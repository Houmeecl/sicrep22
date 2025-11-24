# Document Validation Service

## Overview
Automated document validation service for SICREP certification workflow. Provides OCR simulation, checklist validation, and confidence scoring.

## Current Implementation Status

### ✅ Implemented Features
- OCR-based validation simulation (4 document types)
- Checklist validation
- Confidence scoring (keyword matching + text length)
- Manual evaluator override workflow
- Audit trail with `validatedBy` attribution
- Support for both certification and request documents
- Complete API endpoints with authentication and authorization

### ⚠️ Known Limitations (v1.0 - Mock/Simulation)

1. **File Storage**:
   - Currently only supports inline base64 `fileData`
   - Does NOT fetch files from object storage URLs
   - Will return 422 error if `fileData` is null
   - **Production TODO**: Integrate with ObjectStorageService to fetch documents by URL

2. **OCR Simulation**:
   - Uses hardcoded templates per document type
   - Does NOT perform real OCR on images/PDFs
   - **Production TODO**: Integrate Tesseract.js (client-side) or AWS Textract (server-side)

3. **AI Validation**:
   - Placeholder implementation
   - **Production TODO**: Integrate OpenAI Vision API or similar for semantic analysis

4. **Confidence Scoring**:
   - Simple keyword matching algorithm
   - Does not account for document layout, formatting, or signature verification
   - **Production TODO**: Machine learning model for more sophisticated scoring

## API Endpoints

### POST `/api/certifications/:id/documents/:documentId/validate`
Validates a certification document.

**Auth**: Requires role `admin`, `evaluador`, or `auditor`

**Body**:
```json
{
  "validationType": "ocr_check" | "checklistValidation" | "ai_scoring" | "manual_review"
}
```

**Response**: `DocumentValidation` object with status, confidence score, and findings

### POST `/api/certification-requests/:requestId/documents/:documentId/validate`
Validates a request document during public inscription.

**Auth**: Requires role `admin`, `evaluador`, or `auditor`

**Body**: Same as above

### PATCH `/api/document-validations/:id/override`
Allows manual override by evaluator.

**Auth**: Requires role `admin`, `evaluador`, or `auditor`

**Body**:
```json
{
  "status": "approved" | "rejected" | "requires_review",
  "notes": "Evaluator notes (required)"
}
```

## Validation Types

### `ocr_check`
- Extracts text using OCR (currently simulated)
- Validates required keywords per document type
- Calculates confidence score
- Status: `approved` (≥min confidence) | `requires_review` (40-min) | `rejected` (<40)

### `checklistValidation`
- Validates file size, format, readability
- Binary pass/fail checks
- Ideal for pre-validation before OCR

### `ai_scoring`
- Placeholder for AI-powered semantic analysis
- Would extract structured fields and detect anomalies
- Not implemented in v1.0

### `manual_review`
- Marks document for manual evaluation
- Always returns `requires_review` status

## Document Type Rules

| Document Type | Required Keywords | Min Confidence |
|--------------|------------------|----------------|
| `rut_certificate` | RUT, SII, Servicio de Impuestos | 70% |
| `incorporation_cert` | constitución, sociedad, escritura pública | 65% |
| `payment_proof` | pago, transferencia, comprobante | 60% |
| `technical_sheet` | ficha técnica, especificaciones, material | 70% |
| `default` | (none) | 50% |

## Usage Example

```typescript
import { documentValidationService } from './services/document-validation';

// Validate a certification document
const validation = await documentValidationService.validateCertificationDocument(
  documentId,
  certificationId,
  'ocr_check',
  userId
);

console.log(validation.status); // 'approved' | 'rejected' | 'requires_review'
console.log(validation.confidenceScore); // '85.00'
console.log(JSON.parse(validation.findings)); // Array of findings
```

## Production Upgrade Path

1. **File Retrieval**: Integrate ObjectStorageService
2. **Real OCR**: Tesseract.js (browser) or AWS Textract (server)
3. **AI Analysis**: OpenAI Vision API for semantic extraction
4. **Advanced Scoring**: ML model trained on Chilean legal documents
5. **Signature Verification**: Digital signature validation
6. **Template Matching**: Document layout analysis

## Security Considerations

✅ **Implemented**:
- Role-based access control (evaluators/auditors only)
- Ownership verification (documents belong to correct certification/request)
- Audit trail with `validatedBy` attribution
- Input validation with Zod schemas

⚠️ **Future Enhancements**:
- Rate limiting on validation endpoints
- Validation queue to prevent DoS
- Document encryption at rest
