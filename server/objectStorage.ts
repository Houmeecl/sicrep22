/**
 * Object Storage Service for SICREP
 * Handles PDFs, RETC XMLs, and certification attachments
 * Based on Replit Object Storage blueprint
 */
import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";
import {
  ObjectAclPolicy,
  ObjectPermission,
  canAccessObject,
  getObjectAclPolicy,
  setObjectAclPolicy,
} from "./objectAcl";
import { retry, CircuitBreaker, shouldRetryNetworkError, withTimeout } from "./resilience";
import { logger } from "./logger";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

export const objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token",
      },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

const objectStorageCircuitBreaker = new CircuitBreaker({
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 60000,
  resetTimeout: 120000,
  onStateChange: (state) => {
    logger.info(`Object Storage circuit breaker state: ${state}`);
  },
});

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export class ObjectStorageService {
  constructor() {}

  getPublicObjectSearchPaths(): Array<string> {
    const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
    const paths = Array.from(
      new Set(
        pathsStr
          .split(",")
          .map((path) => path.trim())
          .filter((path) => path.length > 0)
      )
    );
    if (paths.length === 0) {
      throw new Error(
        "PUBLIC_OBJECT_SEARCH_PATHS not set. Create a bucket in 'Object Storage' " +
          "tool and set PUBLIC_OBJECT_SEARCH_PATHS env var (comma-separated paths)."
      );
    }
    return paths;
  }

  getPrivateObjectDir(): string {
    const dir = process.env.PRIVATE_OBJECT_DIR || "";
    if (!dir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' " +
          "tool and set PRIVATE_OBJECT_DIR env var."
      );
    }
    return dir;
  }

  async searchPublicObject(filePath: string): Promise<File | null> {
    for (const searchPath of this.getPublicObjectSearchPaths()) {
      const fullPath = `${searchPath}/${filePath}`;
      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);

      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }
    return null;
  }

  async downloadObject(file: File, res: Response, cacheTtlSec: number = 3600) {
    try {
      const [metadata] = await file.getMetadata();
      const aclPolicy = await getObjectAclPolicy(file);
      const isPublic = aclPolicy?.visibility === "public";
      
      res.set({
        "Content-Type": metadata.contentType || "application/octet-stream",
        "Content-Length": metadata.size,
        "Cache-Control": `${isPublic ? "public" : "private"}, max-age=${cacheTtlSec}`,
        "Content-Disposition": `inline; filename="${file.name.split('/').pop()}"`,
      });

      const stream = file.createReadStream();

      stream.on("error", (err) => {
        console.error("Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Error streaming file" });
        }
      });

      stream.pipe(res);
    } catch (error) {
      console.error("Error downloading file:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Error downloading file" });
      }
    }
  }

  async getObjectEntityUploadURL(): Promise<string> {
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/uploads/${objectId}`;
    const { bucketName, objectName } = parseObjectPath(fullPath);

    return signObjectURL({
      bucketName,
      objectName,
      method: "PUT",
      ttlSec: 900,
    });
  }

  async getObjectEntityFile(objectPath: string): Promise<File> {
    if (!objectPath.startsWith("/objects/")) {
      throw new ObjectNotFoundError();
    }

    const parts = objectPath.slice(1).split("/");
    if (parts.length < 2) {
      throw new ObjectNotFoundError();
    }

    const entityId = parts.slice(1).join("/");
    
    // SECURITY: Prevent path traversal attacks
    if (entityId.includes("..") || entityId.includes("//") || entityId.startsWith("/")) {
      throw new ObjectNotFoundError();
    }

    let entityDir = this.getPrivateObjectDir();
    if (!entityDir.endsWith("/")) {
      entityDir = `${entityDir}/`;
    }
    const objectEntityPath = `${entityDir}${entityId}`;
    const { bucketName, objectName } = parseObjectPath(objectEntityPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const objectFile = bucket.file(objectName);
    const [exists] = await objectFile.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }
    return objectFile;
  }

  normalizeObjectEntityPath(rawPath: string): string {
    if (!rawPath.startsWith("https://storage.googleapis.com/")) {
      return rawPath;
    }

    const url = new URL(rawPath);
    const rawObjectPath = url.pathname;

    let objectEntityDir = this.getPrivateObjectDir();
    if (!objectEntityDir.endsWith("/")) {
      objectEntityDir = `${objectEntityDir}/`;
    }

    if (!rawObjectPath.startsWith(objectEntityDir)) {
      return rawObjectPath;
    }

    const entityId = rawObjectPath.slice(objectEntityDir.length);
    return `/objects/${entityId}`;
  }

  async trySetObjectEntityAclPolicy(
    rawPath: string,
    aclPolicy: ObjectAclPolicy
  ): Promise<string> {
    const normalizedPath = this.normalizeObjectEntityPath(rawPath);
    if (!normalizedPath.startsWith("/")) {
      return normalizedPath;
    }

    const objectFile = await this.getObjectEntityFile(normalizedPath);
    await setObjectAclPolicy(objectFile, aclPolicy);
    return normalizedPath;
  }

  async canAccessObjectEntity({
    userId,
    objectFile,
    requestedPermission,
  }: {
    userId?: string;
    objectFile: File;
    requestedPermission?: ObjectPermission;
  }): Promise<boolean> {
    return canAccessObject({
      userId,
      objectFile,
      requestedPermission: requestedPermission ?? ObjectPermission.READ,
    });
  }

  /**
   * Upload PDF to object storage with ACL enforcement
   * Returns the storage path for database storage
   */
  async uploadPDF(
    pdfBuffer: Buffer,
    filename: string,
    aclPolicy: ObjectAclPolicy
  ): Promise<string> {
    // Sanitize filename to prevent path traversal
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/pdfs/${objectId}/${sanitizedFilename}`;
    const { bucketName, objectName } = parseObjectPath(fullPath);

    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(objectName);

    // Upload with resilience (circuit breaker + retry + timeout)
    await objectStorageCircuitBreaker.execute(async () => {
      return await retry(
        async () => {
          return await withTimeout(
            file.save(pdfBuffer, {
              contentType: 'application/pdf',
              metadata: {
                contentType: 'application/pdf',
                'custom:aclPolicy': JSON.stringify(aclPolicy),
              },
            }),
            60000,
            "PDF upload timed out"
          );
        },
        {
          maxAttempts: 3,
          initialDelay: 1000,
          maxDelay: 10000,
          backoffFactor: 2,
          shouldRetry: shouldRetryNetworkError,
          onRetry: (error, attempt) => {
            logger.warn(`Retrying PDF upload`, {
              filename: sanitizedFilename,
              attempt,
              error: error.message,
            });
          },
        }
      );
    });

    logger.info("PDF uploaded successfully", {
      filename: sanitizedFilename,
      objectId,
    });

    return `/objects/pdfs/${objectId}/${sanitizedFilename}`;
  }

  /**
   * Upload RETC XML to object storage with ACL enforcement
   */
  async uploadRETCXML(
    xmlContent: string,
    filename: string,
    aclPolicy: ObjectAclPolicy
  ): Promise<string> {
    // Sanitize filename
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/retc/${objectId}/${sanitizedFilename}`;
    const { bucketName, objectName } = parseObjectPath(fullPath);

    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(objectName);

    // Upload with resilience (circuit breaker + retry + timeout)
    await objectStorageCircuitBreaker.execute(async () => {
      return await retry(
        async () => {
          return await withTimeout(
            file.save(xmlContent, {
              contentType: 'application/xml',
              metadata: {
                contentType: 'application/xml',
                'custom:aclPolicy': JSON.stringify(aclPolicy),
              },
            }),
            60000,
            "RETC XML upload timed out"
          );
        },
        {
          maxAttempts: 3,
          initialDelay: 1000,
          maxDelay: 10000,
          backoffFactor: 2,
          shouldRetry: shouldRetryNetworkError,
          onRetry: (error, attempt) => {
            logger.warn(`Retrying RETC XML upload`, {
              filename: sanitizedFilename,
              attempt,
              error: error.message,
            });
          },
        }
      );
    });

    logger.info("RETC XML uploaded successfully", {
      filename: sanitizedFilename,
      objectId,
    });

    return `/objects/retc/${objectId}/${sanitizedFilename}`;
  }

  /**
   * Upload field evaluation photo to object storage with ACL enforcement
   */
  async uploadFieldEvaluationPhoto(
    imageBuffer: Buffer,
    filename: string,
    aclPolicy: ObjectAclPolicy
  ): Promise<string> {
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/field-evaluations/${objectId}/${sanitizedFilename}`;
    const { bucketName, objectName } = parseObjectPath(fullPath);

    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(objectName);

    const extension = sanitizedFilename.split('.').pop()?.toLowerCase();
    const contentType = extension === 'png' ? 'image/png' : 'image/jpeg';

    await objectStorageCircuitBreaker.execute(async () => {
      return await retry(
        async () => {
          return await withTimeout(
            file.save(imageBuffer, {
              contentType,
              metadata: {
                contentType,
                'custom:aclPolicy': JSON.stringify(aclPolicy),
              },
            }),
            60000,
            "Field evaluation photo upload timed out"
          );
        },
        {
          maxAttempts: 3,
          initialDelay: 1000,
          maxDelay: 10000,
          backoffFactor: 2,
          shouldRetry: shouldRetryNetworkError,
          onRetry: (error, attempt) => {
            logger.warn(`Retrying field evaluation photo upload`, {
              filename: sanitizedFilename,
              attempt,
              error: error.message,
            });
          },
        }
      );
    });

    logger.info("Field evaluation photo uploaded successfully", {
      filename: sanitizedFilename,
      objectId,
    });

    return `/objects/field-evaluations/${objectId}/${sanitizedFilename}`;
  }

  /**
   * Delete old files (cleanup job)
   */
  async deleteOldFiles(olderThanDays: number = 90): Promise<number> {
    const privateObjectDir = this.getPrivateObjectDir();
    const { bucketName } = parseObjectPath(privateObjectDir);
    const bucket = objectStorageClient.bucket(bucketName);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    const [files] = await bucket.getFiles({
      prefix: privateObjectDir.replace(/^\/[^/]+\//, ''),
    });

    let deletedCount = 0;
    for (const file of files) {
      const [metadata] = await file.getMetadata();
      if (!metadata.timeCreated) continue;
      
      const createdDate = new Date(metadata.timeCreated);
      if (createdDate < cutoffDate) {
        await file.delete();
        deletedCount++;
      }
    }

    return deletedCount;
  }
}

function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");

  return {
    bucketName,
    objectName,
  };
}

async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec,
}: {
  bucketName: string;
  objectName: string;
  method: "GET" | "PUT" | "DELETE" | "HEAD";
  ttlSec: number;
}): Promise<string> {
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, ` +
        `make sure you're running on Replit`
    );
  }

  const { signed_url: signedURL } = await response.json();
  return signedURL;
}
