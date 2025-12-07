import axios from 'axios';

interface ZohoTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  error?: string;
}

interface ZohoLead {
  id?: string;
  Company: string;
  Last_Name: string;
  First_Name?: string;
  Email: string;
  Phone?: string;
  Description?: string;
  Lead_Source?: string;
  Lead_Status?: string;
  Industry?: string;
  Street?: string;
  City?: string;
  State?: string;
  Country?: string;
  Zip_Code?: string;
}

interface ZohoContact {
  id?: string;
  Last_Name: string;
  First_Name?: string;
  Email: string;
  Phone?: string;
  Account_Name?: string;
  Description?: string;
  Mailing_Street?: string;
  Mailing_City?: string;
  Mailing_State?: string;
  Mailing_Country?: string;
  Mailing_Zip?: string;
}

interface ZohoAccount {
  id?: string;
  Account_Name: string;
  Phone?: string;
  Website?: string;
  Industry?: string;
  Description?: string;
  Billing_Street?: string;
  Billing_City?: string;
  Billing_State?: string;
  Billing_Country?: string;
  Billing_Code?: string;
}

interface ZohoApiResponse<T> {
  data: T[];
  info?: {
    per_page: number;
    count: number;
    page: number;
    more_records: boolean;
  };
}

class ZohoCrmService {
  private clientId: string;
  private clientSecret: string;
  private refreshToken: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;
  private baseUrl: string;
  private accountsUrl: string;
  private isConfigured: boolean = false;

  constructor() {
    this.clientId = process.env.ZOHO_CLIENT_ID || '';
    this.clientSecret = process.env.ZOHO_CLIENT_SECRET || '';
    this.refreshToken = process.env.ZOHO_REFRESH_TOKEN || '';
    
    const region = process.env.ZOHO_REGION || 'com';
    this.baseUrl = `https://www.zohoapis.${region}/crm/v2`;
    this.accountsUrl = `https://accounts.zoho.${region}`;

    this.isConfigured = !!(this.clientId && this.clientSecret && this.refreshToken);
    
    if (!this.isConfigured) {
      console.log('[zoho] Variables no configuradas. Requiere: ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN');
    } else {
      console.log('[zoho] Zoho CRM configurado correctamente');
    }
  }

  public getStatus(): { configured: boolean; region: string } {
    return {
      configured: this.isConfigured,
      region: process.env.ZOHO_REGION || 'com'
    };
  }

  private async refreshAccessToken(): Promise<string> {
    if (!this.isConfigured) {
      throw new Error('Zoho CRM no está configurado');
    }

    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post<ZohoTokenResponse>(
        `${this.accountsUrl}/oauth/v2/token`,
        null,
        {
          params: {
            refresh_token: this.refreshToken,
            client_id: this.clientId,
            client_secret: this.clientSecret,
            grant_type: 'refresh_token'
          }
        }
      );

      if (response.data.error) {
        throw new Error(`Zoho OAuth error: ${response.data.error}`);
      }

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;

      console.log('[zoho] Access token renovado');
      return this.accessToken!;
    } catch (error: any) {
      console.error('[zoho] Error renovando token:', error.response?.data || error.message);
      throw new Error('Error al renovar token de Zoho');
    }
  }

  private async makeRequest<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    data?: any
  ): Promise<T> {
    const token = await this.refreshAccessToken();

    try {
      const response = await axios({
        method,
        url: `${this.baseUrl}${endpoint}`,
        headers: {
          'Authorization': `Zoho-oauthtoken ${token!}`,
          'Content-Type': 'application/json'
        },
        data
      });

      return response.data;
    } catch (error: any) {
      console.error('[zoho] API error:', error.response?.data || error.message);
      throw new Error(`Zoho API error: ${error.response?.data?.message || error.message}`);
    }
  }

  async getLeads(page: number = 1, perPage: number = 200): Promise<ZohoApiResponse<ZohoLead>> {
    return this.makeRequest<ZohoApiResponse<ZohoLead>>(
      'GET',
      `/Leads?page=${page}&per_page=${perPage}`
    );
  }

  async createLead(lead: ZohoLead): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('POST', '/Leads', { data: [lead] });
  }

  async updateLead(id: string, lead: Partial<ZohoLead>): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('PUT', `/Leads/${id}`, { data: [lead] });
  }

  async deleteLead(id: string): Promise<void> {
    await this.makeRequest('DELETE', `/Leads?ids=${id}`);
  }

  async getContacts(page: number = 1, perPage: number = 200): Promise<ZohoApiResponse<ZohoContact>> {
    return this.makeRequest<ZohoApiResponse<ZohoContact>>(
      'GET',
      `/Contacts?page=${page}&per_page=${perPage}`
    );
  }

  async createContact(contact: ZohoContact): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('POST', '/Contacts', { data: [contact] });
  }

  async updateContact(id: string, contact: Partial<ZohoContact>): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('PUT', `/Contacts/${id}`, { data: [contact] });
  }

  async getAccounts(page: number = 1, perPage: number = 200): Promise<ZohoApiResponse<ZohoAccount>> {
    return this.makeRequest<ZohoApiResponse<ZohoAccount>>(
      'GET',
      `/Accounts?page=${page}&per_page=${perPage}`
    );
  }

  async createAccount(account: ZohoAccount): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('POST', '/Accounts', { data: [account] });
  }

  async updateAccount(id: string, account: Partial<ZohoAccount>): Promise<{ data: { id: string }[] }> {
    return this.makeRequest('PUT', `/Accounts/${id}`, { data: [account] });
  }

  async syncProviderToZoho(provider: {
    id: string;
    name: string;
    rut: string;
    email: string;
    phone?: string;
    address?: string;
    status?: string;
  }): Promise<{ zohoId: string; module: string }> {
    if (!this.isConfigured) {
      throw new Error('Zoho CRM no está configurado');
    }

    const lead: ZohoLead = {
      Company: provider.name,
      Last_Name: provider.name,
      Email: provider.email,
      Phone: provider.phone || undefined,
      Description: `RUT: ${provider.rut}\nEstado: ${provider.status || 'normal'}`,
      Lead_Source: 'SICREP',
      Lead_Status: provider.status === 'normal' ? 'Qualified' : 'Not Qualified',
      Industry: 'Mining Suppliers',
      Street: provider.address || undefined
    };

    const result = await this.createLead(lead);
    
    if (result.data && result.data[0]) {
      console.log(`[zoho] Proveedor ${provider.name} sincronizado como Lead ${result.data[0].id}`);
      return {
        zohoId: result.data[0].id,
        module: 'Leads'
      };
    }

    throw new Error('No se pudo crear el lead en Zoho');
  }

  async convertLeadToAccount(leadId: string, provider: {
    name: string;
    rut: string;
    email: string;
    phone?: string;
    address?: string;
  }): Promise<{ accountId: string; contactId: string }> {
    const account: ZohoAccount = {
      Account_Name: provider.name,
      Phone: provider.phone,
      Industry: 'Mining Suppliers',
      Description: `RUT: ${provider.rut}\nProveedor acreditado SICREP`,
      Billing_Street: provider.address
    };

    const contact: ZohoContact = {
      Last_Name: provider.name,
      Email: provider.email,
      Phone: provider.phone,
      Description: 'Contacto principal del proveedor'
    };

    const [accountResult, contactResult] = await Promise.all([
      this.createAccount(account),
      this.createContact(contact)
    ]);

    if (leadId) {
      try {
        await this.deleteLead(leadId);
      } catch (e) {
        console.warn('[zoho] No se pudo eliminar el lead original:', e);
      }
    }

    return {
      accountId: accountResult.data[0].id,
      contactId: contactResult.data[0].id
    };
  }

  async searchLeadByEmail(email: string): Promise<ZohoLead | null> {
    try {
      const response = await this.makeRequest<ZohoApiResponse<ZohoLead>>(
        'GET',
        `/Leads/search?email=${encodeURIComponent(email)}`
      );
      return response.data?.[0] || null;
    } catch {
      return null;
    }
  }

  async searchAccountByName(name: string): Promise<ZohoAccount | null> {
    try {
      const response = await this.makeRequest<ZohoApiResponse<ZohoAccount>>(
        'GET',
        `/Accounts/search?criteria=(Account_Name:equals:${encodeURIComponent(name)})`
      );
      return response.data?.[0] || null;
    } catch {
      return null;
    }
  }
}

export const zohoCrmService = new ZohoCrmService();
export type { ZohoLead, ZohoContact, ZohoAccount };
