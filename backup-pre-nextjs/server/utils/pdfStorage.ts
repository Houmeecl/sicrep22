import { promises as fs } from "fs";
import path from "path";

interface SavePDFOptions {
  subdirectory?: string;
  overwrite?: boolean;
}

export interface SavePDFResult {
  absolutePath: string;
  relativePath: string;
  size: number;
}

const DEFAULT_OUTPUT_DIR = process.env.PDF_OUTPUT_DIR
  ? path.resolve(process.env.PDF_OUTPUT_DIR)
  : path.join(process.cwd(), "generated-pdfs");

async function ensureDirectory(targetDir: string) {
  await fs.mkdir(targetDir, { recursive: true });
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function savePDF(
  buffer: Buffer,
  fileName: string,
  options: SavePDFOptions = {}
): Promise<SavePDFResult> {
  const subdirectory = options.subdirectory ? sanitizeFileName(options.subdirectory) : undefined;
  const baseDir = subdirectory
    ? path.join(DEFAULT_OUTPUT_DIR, subdirectory)
    : DEFAULT_OUTPUT_DIR;

  await ensureDirectory(baseDir);

  const sanitizedName = sanitizeFileName(fileName);
  let filePath = path.join(baseDir, sanitizedName);

  if (options.overwrite === false) {
    const fileExists = await fs
      .access(filePath)
      .then(() => true)
      .catch(() => false);

    if (fileExists) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const ext = path.extname(sanitizedName);
      const base = path.basename(sanitizedName, ext);
      filePath = path.join(baseDir, `${base}-${timestamp}${ext}`);
    }
  }

  await fs.writeFile(filePath, buffer);

  return {
    absolutePath: filePath,
    relativePath: path.relative(process.cwd(), filePath),
    size: buffer.length,
  };
}

export { DEFAULT_OUTPUT_DIR as PDF_OUTPUT_DIR };
