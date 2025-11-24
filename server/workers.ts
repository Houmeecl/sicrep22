/**
 * Queue Workers for async task processing
 * Specific workers for PDFs, emails, blockchain transactions, etc.
 */

import { persistentQueueManager as queueManager, Job } from "./persistent-queue";
import { generateOfficialREPCertificate, generateEvaluationReport } from "./pdf-generator";
import { generateESGReport } from "./esg-pdf-generator";
import { sendEmail, emailTemplates } from "./services/email";
import { ObjectStorageService } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";

// ========== PDF Generation Workers ==========

export interface PDFJobData {
  type: "certification" | "evaluation" | "esg";
  certificationId?: string;
  certificationCode?: string;
  certificationData?: any;
  aclPolicy?: any;
}

const pdfQueue = queueManager.getQueue<PDFJobData>("pdf-generation", {
  maxAttempts: 3,
  retryDelay: 2000,
  maxConcurrency: 2, // Limit PDF generation concurrency
  retryBackoff: "exponential",
});

pdfQueue.process(async (job: Job<PDFJobData>) => {
  const { type, certificationId, certificationCode, certificationData, aclPolicy } = job.data;

  let pdfBuffer: Buffer;
  let filename: string;

  switch (type) {
    case "certification":
      if (!certificationData) {
        throw new Error("certificationData is required for certification PDF");
      }
      pdfBuffer = await generateOfficialREPCertificate(certificationData);
      filename = `certificado-${certificationCode || certificationId}.pdf`;
      break;

    case "evaluation":
      if (!certificationData) {
        throw new Error("certificationData is required for evaluation PDF");
      }
      pdfBuffer = await generateEvaluationReport(certificationData);
      filename = `evaluacion-${certificationCode || certificationId}.pdf`;
      break;

    case "esg":
      if (!certificationData) {
        throw new Error("certificationData is required for ESG PDF");
      }
      pdfBuffer = await generateESGReport(certificationData);
      filename = `esg-${certificationCode || certificationId}.pdf`;
      break;

    default:
      throw new Error(`Unknown PDF type: ${type}`);
  }

  // Upload to object storage if ACL policy provided
  if (aclPolicy) {
    const objectStorageService = new ObjectStorageService();
    const objectPath = await objectStorageService.uploadPDF(pdfBuffer, filename, aclPolicy);
    return { objectPath, filename };
  }

  return { buffer: pdfBuffer.toString("base64"), filename };
});

// Listen to events
pdfQueue.on("job:completed", (job: Job<PDFJobData>) => {
  console.log(`✓ PDF generated: ${job.data.type} - ${job.id}`);
});

pdfQueue.on("job:failed", (job: Job<PDFJobData>) => {
  console.error(`✗ PDF generation failed: ${job.data.type} - ${job.id}:`, job.error);
});

// ========== Email Workers ==========

export interface EmailJobData {
  to: string;
  subject: string;
  html: string;
  templateName?: string;
  templateData?: any;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
  }>;
}

const emailQueue = queueManager.getQueue<EmailJobData>("email", {
  maxAttempts: 5, // More retries for emails
  retryDelay: 3000,
  maxConcurrency: 10,
  retryBackoff: "exponential",
});

emailQueue.process(async (job: Job<EmailJobData>) => {
  const { to, subject, html, templateName, templateData } = job.data;

  let emailHtml = html;

  // Use template if provided
  if (templateName && templateName in emailTemplates) {
    const template = emailTemplates[templateName as keyof typeof emailTemplates];
    if (typeof template === 'function') {
      // Templates may have different number of arguments, so we use spread
      emailHtml = (template as any)(...Object.values(templateData || {}));
    }
  }

  await sendEmail({
    to,
    subject,
    html: emailHtml,
  });

  return { to, subject, sentAt: new Date() };
});

emailQueue.on("job:completed", (job: Job<EmailJobData>) => {
  console.log(`✓ Email sent to: ${job.data.to} - ${job.id}`);
});

emailQueue.on("job:failed", (job: Job<EmailJobData>) => {
  console.error(`✗ Email failed to: ${job.data.to} - ${job.id}:`, job.error);
});

// ========== Blockchain Workers ==========

export interface BlockchainJobData {
  action: "register" | "validate" | "verify";
  certificationId: string;
  certificationCode: string;
  data: any;
  gasLimit?: string;
}

const blockchainQueue = queueManager.getQueue<BlockchainJobData>("blockchain", {
  maxAttempts: 5,
  retryDelay: 5000, // Higher delay for blockchain
  maxConcurrency: 3,
  retryBackoff: "exponential",
});

blockchainQueue.process(async (job: Job<BlockchainJobData>) => {
  const { action, certificationId, certificationCode, data } = job.data;

  // Simulate blockchain transaction
  // In production, integrate with Web3.js or Ethers.js
  console.log(`🔗 Processing blockchain ${action} for cert ${certificationCode}`);

  // Simulate transaction time
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000));

  // Generate mock transaction hash
  const txHash = `0x${Buffer.from(`${certificationId}-${Date.now()}`).toString("hex")}`;

  return {
    action,
    certificationId,
    transactionHash: txHash,
    blockNumber: Math.floor(Math.random() * 1000000),
    gasUsed: Math.floor(Math.random() * 100000),
    timestamp: new Date(),
  };
});

blockchainQueue.on("job:completed", (job: Job<BlockchainJobData>) => {
  console.log(`✓ Blockchain ${job.data.action} completed: ${job.data.certificationCode}`);
});

blockchainQueue.on("job:failed", (job: Job<BlockchainJobData>) => {
  console.error(`✗ Blockchain ${job.data.action} failed: ${job.data.certificationCode}:`, job.error);
});

// ========== RETC XML Workers ==========

export interface RETCJobData {
  month: string;
  providerId: string;
  certifications: any[];
}

const retcQueue = queueManager.getQueue<RETCJobData>("retc-xml", {
  maxAttempts: 3,
  retryDelay: 2000,
  maxConcurrency: 3,
  retryBackoff: "exponential",
});

retcQueue.process(async (job: Job<RETCJobData>) => {
  const { month, providerId, certifications } = job.data;

  // Generate RETC XML (simplified - actual implementation in retc-service.ts)
  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<RETC>
  <Month>${month}</Month>
  <Provider>${providerId}</Provider>
  <Certifications count="${certifications.length}">
    ${certifications.map((cert: any) => `
    <Certification id="${cert.id}">
      <Code>${cert.code}</Code>
      <Material>${cert.material}</Material>
      <Weight>${cert.weight}</Weight>
    </Certification>`).join("")}
  </Certifications>
</RETC>`;

  return {
    month,
    providerId,
    certificationsCount: certifications.length,
    xmlContent,
    generatedAt: new Date(),
  };
});

retcQueue.on("job:completed", (job: Job<RETCJobData>) => {
  console.log(`✓ RETC XML generated for ${job.data.month} - Provider ${job.data.providerId}`);
});

retcQueue.on("job:failed", (job: Job<RETCJobData>) => {
  console.error(`✗ RETC XML generation failed for ${job.data.month}:`, job.error);
});

// ========== Helper Functions ==========

/**
 * Queue a PDF generation job
 */
export async function queuePDFGeneration(data: PDFJobData) {
  return await pdfQueue.add("generate-pdf", data);
}

/**
 * Queue an email
 */
export async function queueEmail(data: EmailJobData) {
  return await emailQueue.add("send-email", data);
}

/**
 * Queue a blockchain transaction
 */
export async function queueBlockchainTransaction(data: BlockchainJobData) {
  return await blockchainQueue.add("blockchain-tx", data);
}

/**
 * Queue RETC XML generation
 */
export async function queueRETCGeneration(data: RETCJobData) {
  return await retcQueue.add("generate-retc", data);
}

/**
 * Get all queue stats
 */
export function getQueueStats() {
  return queueManager.getAllStats();
}

/**
 * Clean old jobs from all queues (run periodically)
 */
export function cleanOldJobs() {
  // Clean jobs older than 1 hour
  queueManager.cleanAll(3600000);
}

// Run cleanup every 10 minutes
setInterval(cleanOldJobs, 600000);

export {
  pdfQueue,
  emailQueue,
  blockchainQueue,
  retcQueue,
};
