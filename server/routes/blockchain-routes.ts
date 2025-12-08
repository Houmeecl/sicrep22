/**
 * Blockchain API Routes for SICREP
 * Endpoints para consultar y validar trazabilidad blockchain
 */

import type { Express } from "express";
import { db } from "./db";
import { certifications, nfcEvents, providers, users } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import {
  createBlock,
  validateBlock,
  validateChain,
  generateCertificationHash,
  formatHashShort,
  type Block
} from "../shared/blockchain-utils";

export function registerBlockchainRoutes(app: Express) {

  /**
   * GET /api/blockchain/:certificationCode
   * Obtiene la cadena de bloques completa para una certificación
   */
  app.get("/api/blockchain/:certificationCode", async (req, res) => {
    try {
      const { certificationCode } = req.params;

      // Buscar certificación
      const cert = await db.query.certifications.findFirst({
        where: eq(certifications.code, certificationCode)
      });

      if (!cert) {
        return res.status(404).json({
          error: "Certificación no encontrada"
        });
      }

      // Buscar proveedor relacionado
      const provider = await db.query.providers.findFirst({
        where: eq(providers.id, cert.providerId)
      });

      // Buscar evaluador si está asignado
      const evaluator = cert.assignedTo ? await db.query.users.findFirst({
        where: eq(users.id, cert.assignedTo)
      }) : null;

      // Buscar eventos NFC relacionados
      const events = await db.query.nfcEvents.findMany({
        where: eq(nfcEvents.certificationId, cert.id),
        orderBy: desc(nfcEvents.createdAt)
      });

      // Construir cadena de bloques
      const blocks: Block[] = [];
      let previousHash = "0";

      // Bloque génesis: Creación de certificación
      const genesisBlock = createBlock(
        {
          action: "CREATED",
          certificationCode: cert.code,
          providerName: provider?.name || "Unknown",
          providerRut: provider?.rut || "",
          status: cert.status,
          timestamp: cert.createdAt ? new Date(cert.createdAt).getTime() : Date.now()
        },
        previousHash,
        2
      );
      blocks.push(genesisBlock);
      previousHash = genesisBlock.hash;

      // Bloque de evaluación (si existe)
      if (cert.status === "evaluated" || cert.status === "certified") {
        const evaluationBlock = createBlock(
          {
            action: "EVALUATED",
            certificationCode: cert.code,
            evaluator: evaluator?.fullName || "Unknown",
            scoreDocumentales: cert.scoreDocumentales || 0,
            scoreOperativos: cert.scoreOperativos || 0,
            scoreValorAgregado: cert.scoreValorAgregado || 0,
            scoreTotal: cert.scoreTotal || 0,
            status: cert.scoreTotal && cert.scoreTotal >= 60 ? "APPROVED" : "REJECTED"
          },
          previousHash,
          2
        );
        blocks.push(evaluationBlock);
        previousHash = evaluationBlock.hash;
      }

      // Bloque de certificación (si está certificado)
      if (cert.status === "certified") {
        const certificationBlock = createBlock(
          {
            action: "CERTIFIED",
            certificationCode: cert.code,
            nfcTag: cert.nfcTag,
            blockchainHash: cert.blockchainHash,
            issuedAt: cert.createdAt ? new Date(cert.createdAt).toISOString() : new Date().toISOString(),
            expiresAt: cert.expiresAt ? new Date(cert.expiresAt).toISOString() : ""
          },
          previousHash,
          2
        );
        blocks.push(certificationBlock);
        previousHash = certificationBlock.hash;
      }

      // Bloques de eventos NFC
      for (const event of events) {
        const eventBlock = createBlock(
          {
            action: "NFC_SCAN",
            certificationCode: cert.code,
            eventAction: event.action,
            location: event.location || "Unknown",
            scannedBy: event.userId || "Unknown",
            timestamp: event.createdAt ? new Date(event.createdAt).getTime() : Date.now()
          },
          previousHash,
          2
        );
        blocks.push(eventBlock);
        previousHash = eventBlock.hash;
      }

      res.json({
        certificationCode,
        blocks,
        totalBlocks: blocks.length,
        latestHash: previousHash,
        createdAt: cert.createdAt,
        lastUpdated: new Date()
      });

    } catch (error) {
      console.error("Error fetching blockchain:", error);
      res.status(500).json({
        error: "Error al obtener la cadena de bloques"
      });
    }
  });

  /**
   * POST /api/blockchain/validate
   * Valida la integridad de una cadena de bloques
   */
  app.post("/api/blockchain/validate", async (req, res) => {
    try {
      const { blocks } = req.body as { blocks: Block[] };

      if (!blocks || !Array.isArray(blocks)) {
        return res.status(400).json({
          error: "Se requiere un array de bloques"
        });
      }

      const validationResult = validateChain(blocks);

      res.json({
        ...validationResult,
        totalBlocks: blocks.length,
        timestamp: new Date()
      });

    } catch (error) {
      console.error("Error validating blockchain:", error);
      res.status(500).json({
        error: "Error al validar la cadena de bloques"
      });
    }
  });

  /**
   * GET /api/blockchain/stats
   * Obtiene estadísticas generales de blockchain
   */
  app.get("/api/blockchain/stats", async (req, res) => {
    try {
      // Obtener todas las certificaciones certificadas
      const certifiedCerts = await db.query.certifications.findMany({
        where: eq(certifications.status, "certified")
      });

      const totalCertifications = certifiedCerts.length;
      const totalHashes = certifiedCerts.filter(c => c.blockchainHash).length;

      // Calcular estadísticas
      const stats = {
        totalCertifications,
        totalHashes,
        hashCoverage: totalCertifications > 0
          ? ((totalHashes / totalCertifications) * 100).toFixed(2) + '%'
          : '0%',
        latestCertification: certifiedCerts[0] || null,
        timestamp: new Date()
      };

      res.json(stats);

    } catch (error) {
      console.error("Error fetching blockchain stats:", error);
      res.status(500).json({
        error: "Error al obtener estadísticas"
      });
    }
  });

  /**
   * GET /api/blockchain/hash/:hash
   * Busca certificación por hash
   */
  app.get("/api/blockchain/hash/:hash", async (req, res) => {
    try {
      const { hash } = req.params;

      const cert = await db.query.certifications.findFirst({
        where: eq(certifications.blockchainHash, hash)
      });

      if (!cert) {
        return res.status(404).json({
          error: "Certificación no encontrada para este hash"
        });
      }

      // Buscar proveedor relacionado
      const provider = await db.query.providers.findFirst({
        where: eq(providers.id, cert.providerId)
      });

      res.json({
        certificationCode: cert.code,
        providerName: provider?.name,
        status: cert.status,
        hash: cert.blockchainHash,
        createdAt: cert.createdAt
      });

    } catch (error) {
      console.error("Error searching by hash:", error);
      res.status(500).json({
        error: "Error al buscar por hash"
      });
    }
  });

  /**
   * POST /api/blockchain/generate-hash
   * Genera hash para una certificación (para testing)
   */
  app.post("/api/blockchain/generate-hash", async (req, res) => {
    try {
      const certData = req.body;

      if (!certData.certificationCode || !certData.providerRut) {
        return res.status(400).json({
          error: "Datos de certificación incompletos"
        });
      }

      const hash = generateCertificationHash({
        certificationCode: certData.certificationCode,
        providerName: certData.providerName || "",
        providerRut: certData.providerRut,
        materialType: certData.materialType || "",
        weight: certData.weight || "0",
        recyclability: certData.recyclability || 0,
        scoreTotal: certData.scoreTotal || 0,
        issuedAt: certData.issuedAt ? new Date(certData.issuedAt) : new Date()
      });

      res.json({
        hash,
        hashShort: formatHashShort(hash),
        timestamp: new Date()
      });

    } catch (error) {
      console.error("Error generating hash:", error);
      res.status(500).json({
        error: "Error al generar hash"
      });
    }
  });
}
