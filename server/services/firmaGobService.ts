/**
 * FirmaGob / ClaveÚnica Integration Service
 * Sistema de Firma Electrónica Avanzada del Gobierno de Chile
 *
 * Documentación oficial: https://www.gob.cl/claveunica/
 * API Docs: https://docs.digital.gob.cl/
 */

import crypto from 'crypto';
import { signDocument, verifySignature } from '../../shared/blockchain-utils';
import { logger } from '../logger';

const log = logger.service('firmagob');

export interface FirmaGobConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  environment: 'development' | 'production';
}

export interface DigitalSignature {
  documentHash: string;
  signature: string;
  signedBy: string;
  signedAt: Date;
  algorithm: string;
  certificate?: string;
}

export interface ClaveUnicaUser {
  run: string;
  name: string;
  email: string;
  token: string;
}

class FirmaGobService {
  private config: FirmaGobConfig | null = null;
  private isConfigured: boolean = false;

  private readonly URLS = {
    development: {
      auth: 'https://accounts.claveunica.gob.cl/openidconnect/authorize',
      token: 'https://accounts.claveunica.gob.cl/openidconnect/token',
      userinfo: 'https://www.claveunica.gob.cl/openidconnect/userinfo'
    },
    production: {
      auth: 'https://claveunica.gob.cl/openidconnect/authorize',
      token: 'https://claveunica.gob.cl/openidconnect/token',
      userinfo: 'https://claveunica.gob.cl/openidconnect/userinfo'
    }
  };

  constructor() {
    this.loadConfig();
  }

  private loadConfig() {
    const clientId = process.env.CLAVEUNICA_CLIENT_ID;
    const clientSecret = process.env.CLAVEUNICA_CLIENT_SECRET;
    const redirectUri = process.env.CLAVEUNICA_REDIRECT_URI;
    const environment = (process.env.CLAVEUNICA_ENV || 'development') as 'development' | 'production';

    if (!clientId || !clientSecret || !redirectUri) {
      log.info("Variables no configuradas. Requiere: CLAVEUNICA_CLIENT_ID, CLAVEUNICA_CLIENT_SECRET, CLAVEUNICA_REDIRECT_URI");
      this.isConfigured = false;
      return;
    }

    this.config = { clientId, clientSecret, redirectUri, environment };
    this.isConfigured = true;
    log.info(`Servicio configurado en modo ${environment}`);
  }

  public isAvailable(): boolean {
    return this.isConfigured && this.config !== null;
  }

  public getAuthorizationUrl(state?: string): string | null {
    if (!this.isAvailable() || !this.config) {
      log.debug("Servicio no disponible");
      return null;
    }

    const urls = this.URLS[this.config.environment];
    const stateParam = state || crypto.randomBytes(32).toString('hex');

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      response_type: 'code',
      scope: 'openid run name email',
      redirect_uri: this.config.redirectUri,
      state: stateParam
    });

    return `${urls.auth}?${params.toString()}`;
  }

  public async exchangeCodeForToken(code: string): Promise<{ accessToken: string; idToken: string } | null> {
    if (!this.isAvailable() || !this.config) return null;

    try {
      const urls = this.URLS[this.config.environment];

      const response = await fetch(urls.token, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64')}`
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: this.config.redirectUri
        }).toString()
      });

      if (!response.ok) {
        throw new Error(`Error al obtener token: ${response.statusText}`);
      }

      const data = await response.json();
      return { accessToken: data.access_token, idToken: data.id_token };
    } catch (error) {
      log.error("Error en exchangeCodeForToken", error);
      return null;
    }
  }

  public async getUserInfo(accessToken: string): Promise<ClaveUnicaUser | null> {
    if (!this.isAvailable() || !this.config) return null;

    try {
      const urls = this.URLS[this.config.environment];

      const response = await fetch(urls.userinfo, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });

      if (!response.ok) {
        throw new Error(`Error al obtener info de usuario: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        run: data.RolUnico?.numero || data.sub,
        name: data.name || '',
        email: data.email || '',
        token: accessToken
      };
    } catch (error) {
      log.error("Error en getUserInfo", error);
      return null;
    }
  }

  public async signDocument(
    documentContent: string | Buffer,
    signerRut: string,
    privateKey?: string
  ): Promise<DigitalSignature | null> {
    try {
      const documentHash = crypto.createHash('sha256').update(documentContent).digest('hex');
      let signature: string;

      if (privateKey) {
        signature = signDocument(documentHash, privateKey);
      } else {
        signature = crypto
          .createHmac('sha256', process.env.SIGNING_SECRET || 'sicrep-signing-secret')
          .update(`${documentHash}:${signerRut}`)
          .digest('hex');
      }

      return {
        documentHash,
        signature,
        signedBy: signerRut,
        signedAt: new Date(),
        algorithm: privateKey ? 'RSA-SHA256' : 'HMAC-SHA256'
      };
    } catch (error) {
      log.error("Error firmando documento", error);
      return null;
    }
  }

  public async verifyDocumentSignature(
    documentContent: string | Buffer,
    signature: DigitalSignature,
    publicKey?: string
  ): Promise<boolean> {
    try {
      const documentHash = crypto.createHash('sha256').update(documentContent).digest('hex');

      if (documentHash !== signature.documentHash) {
        log.debug("Hash de documento no coincide");
        return false;
      }

      if (signature.algorithm === 'RSA-SHA256' && publicKey) {
        return verifySignature(documentHash, signature.signature, publicKey);
      } else if (signature.algorithm === 'HMAC-SHA256') {
        const expectedSignature = crypto
          .createHmac('sha256', process.env.SIGNING_SECRET || 'sicrep-signing-secret')
          .update(`${documentHash}:${signature.signedBy}`)
          .digest('hex');
        return signature.signature === expectedSignature;
      }

      return false;
    } catch (error) {
      log.error("Error verificando firma", error);
      return false;
    }
  }

  public generateTimestamp(documentHash: string): string {
    const timestamp = new Date().toISOString();
    const data = `${documentHash}:${timestamp}`;

    const hmac = crypto
      .createHmac('sha256', process.env.TIMESTAMP_SECRET || 'sicrep-timestamp-secret')
      .update(data)
      .digest('hex');

    return Buffer.from(JSON.stringify({ hash: documentHash, timestamp, token: hmac })).toString('base64');
  }

  public verifyTimestamp(timestampToken: string, documentHash: string): boolean {
    try {
      const decoded = JSON.parse(Buffer.from(timestampToken, 'base64').toString());

      if (decoded.hash !== documentHash) return false;

      const data = `${decoded.hash}:${decoded.timestamp}`;
      const expectedToken = crypto
        .createHmac('sha256', process.env.TIMESTAMP_SECRET || 'sicrep-timestamp-secret')
        .update(data)
        .digest('hex');

      return decoded.token === expectedToken;
    } catch (error) {
      log.error("Error verificando timestamp", error);
      return false;
    }
  }

  public generateAuthenticationCertificate(documentData: {
    documentId: string;
    documentType: string;
    documentHash: string;
    signature: DigitalSignature;
    issuer: string;
  }): string {
    const certificate = {
      version: '1.0',
      documentId: documentData.documentId,
      documentType: documentData.documentType,
      documentHash: documentData.documentHash,
      signature: documentData.signature,
      issuer: documentData.issuer,
      issuedAt: new Date().toISOString(),
      standard: 'SICREP-REP-2024',
      certificationAuthority: 'SICREP - Sistema Integral de Certificación REP'
    };

    return Buffer.from(JSON.stringify(certificate, null, 2)).toString('base64');
  }
}

export const firmaGobService = new FirmaGobService();
