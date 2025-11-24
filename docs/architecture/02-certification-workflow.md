# SICREP Certification Workflow - 10-Phase State Machine

This diagram shows the complete certification workflow from initial request through final approval and renewal.

```mermaid
stateDiagram-v2
    [*] --> pending: Public inscription request

    pending --> reviewing: Admin starts review
    pending --> rejected: Admin rejects (incomplete)

    reviewing --> fase_1_analisis_documental: Admin approves
    reviewing --> rejected: Admin rejects (does not meet criteria)

    fase_1_analisis_documental --> fase_2_evaluacion_tecnica: Documents validated
    fase_1_analisis_documental --> rejected: Critical documents missing

    fase_2_evaluacion_tecnica --> fase_3_autoevaluacion: Technical evaluation passed
    fase_2_evaluacion_tecnica --> fase_1_analisis_documental: Requires more documents

    fase_3_autoevaluacion --> fase_4_auditoria_in_situ: Self-evaluation completed
    fase_3_autoevaluacion --> fase_2_evaluacion_tecnica: Technical issues found

    fase_4_auditoria_in_situ --> fase_5_emision_informe: On-site audit passed
    fase_4_auditoria_in_situ --> fase_3_autoevaluacion: Self-evaluation revision needed

    fase_5_emision_informe --> fase_6_programacion_nfc: Report approved
    fase_5_emision_informe --> fase_4_auditoria_in_situ: Audit findings require re-visit

    fase_6_programacion_nfc --> fase_7_validacion_retc: NFC tags programmed & validated
    fase_6_programacion_nfc --> fase_5_emision_informe: NFC programming issues

    fase_7_validacion_retc --> fase_8_emision_certificado: RETC data validated
    fase_7_validacion_retc --> fase_6_programacion_nfc: Data quality issues

    fase_8_emision_certificado --> fase_9_publicacion: Certificate issued
    fase_8_emision_certificado --> fase_7_validacion_retc: Certificate revision needed

    fase_9_publicacion --> fase_10_seguimiento: Published to digital passport
    fase_9_publicacion --> fase_8_emision_certificado: Publication issues

    fase_10_seguimiento --> vigente: Monitoring active
    fase_10_seguimiento --> suspended: Issues detected

    vigente --> suspended: Non-compliance detected
    vigente --> expired: Validity period ended
    vigente --> revoked: Critical violation

    suspended --> vigente: Issues resolved
    suspended --> revoked: Failed to resolve

    expired --> renewal_requested: Provider requests renewal
    renewal_requested --> fase_1_analisis_documental: Renewal approved

    rejected --> [*]
    revoked --> [*]
```

## Phase Descriptions

### Initial States

#### `pending`
- **Entry Point**: Public inscription form submission
- **Duration**: 1-5 business days
- **Responsible**: System (automated)
- **Actions**:
  - Request code generated (CERT-CL-YYYY-NNNNNN)
  - Confirmation email sent
  - Admin notification created
- **Exit Criteria**: Admin reviews and approves/rejects

#### `reviewing`
- **Duration**: 2-7 business days
- **Responsible**: Admin or Evaluador
- **Actions**:
  - Review company information (RUT, legal status)
  - Verify payment proof (if transferencia)
  - Check for existing certifications
  - Validate contact information
- **Exit Criteria**: 
  - **Approve**: Company meets basic requirements → `fase_1`
  - **Reject**: Incomplete or invalid information → `rejected`

### Certification Phases (1-10)

#### Phase 1: `fase_1_analisis_documental`
- **Name**: Documentary Analysis
- **Duration**: 5-10 business days
- **Responsible**: Evaluador técnico
- **Required Documents**:
  - Company RUT certificate
  - Certificate of incorporation
  - Legal representative ID
  - Mutualidad affiliation certificate
  - Product declarations (packaging types, materials, weights)
- **Automated Validation**: 
  - Document presence check
  - OCR extraction of RUT, dates, company name
  - AI scoring of document authenticity
- **Exit Criteria**: All required documents uploaded and validated

#### Phase 2: `fase_2_evaluacion_tecnica`
- **Name**: Technical Evaluation
- **Duration**: 7-14 business days
- **Responsible**: Evaluador técnico + Ingeniero ambiental
- **Actions**:
  - Review packaging specifications
  - Validate material declarations
  - Calculate ESG metrics (recyclability, carbon footprint)
  - Assess RETC reporting capacity
- **Deliverables**:
  - Technical evaluation report
  - ESG calculation worksheet
  - Recommendations for improvement
- **Exit Criteria**: Technical specifications approved

#### Phase 3: `fase_3_autoevaluacion`
- **Name**: Self-Evaluation
- **Duration**: 10-20 business days
- **Responsible**: Provider (proveedor)
- **Actions**:
  - Complete self-assessment checklist
  - Document internal processes
  - Submit evidence of compliance
- **Platform Support**:
  - Online checklist with 50+ questions
  - File upload for evidence
  - Progress tracking
- **Exit Criteria**: Self-evaluation completed and submitted

#### Phase 4: `fase_4_auditoria_in_situ`
- **Name**: On-Site Audit
- **Duration**: Variable (scheduled visit + report)
- **Responsible**: Auditor
- **Actions**:
  - **Field Evaluation** (NEW FEATURE):
    - Visit provider facilities
    - Capture photos of installations
    - Scan NFC/QR tags on products
    - Verify geolocation matches registered address
    - Collect digital signature from representative
  - Verify physical installations
  - Inspect packaging processes
  - Interview staff
  - Check safety and environmental compliance
- **Deliverables**:
  - Audit report with findings
  - Photographic evidence
  - Non-conformity list (if any)
  - Field evaluation data (offline-synced)
- **Exit Criteria**: No critical non-conformities, or corrective actions completed

#### Phase 5: `fase_5_emision_informe`
- **Name**: Report Issuance
- **Duration**: 3-7 business days
- **Responsible**: Evaluador jefe
- **Actions**:
  - Consolidate all evaluation data
  - Generate comprehensive report (PDF)
  - Include ESG metrics, audit findings, recommendations
  - Upload to object storage with ACL protection
- **Exit Criteria**: Report approved by evaluador jefe

#### Phase 6: `fase_6_programacion_nfc`
- **Name**: NFC Programming
- **Duration**: 5-10 business days (includes tag procurement and programming)
- **Responsible**: Programador NFC
- **Actions**:
  - Calculate required NFC tags based on packaging count
  - Program tags with:
    - Unique identifier (UID)
    - Certification code
    - Product metadata
    - Blockchain hash
  - Quality control scan
  - Deliver programmed tags to provider
- **Technology**: Web NFC API (Android), NDEF URL records (iOS)
- **Exit Criteria**: All tags programmed, validated, and delivered

#### Phase 7: `fase_7_validacion_retc`
- **Name**: RETC Validation
- **Duration**: 3-5 business days
- **Responsible**: Analista RETC
- **Actions**:
  - Validate packaging weight data
  - Verify material classifications
  - Calculate total material usage
  - Generate RETC XML export
  - Test XML against RETC schema validation
- **Exit Criteria**: RETC data validated and ready for submission

#### Phase 8: `fase_8_emision_certificado`
- **Name**: Certificate Issuance
- **Duration**: 2-5 business days
- **Responsible**: Director técnico
- **Actions**:
  - Generate official certificate (PDF)
  - Include:
    - Certification number
    - Validity period (typically 2 years)
    - QR code linking to digital passport
    - Authorized signatures
  - Upload to object storage
  - Record in blockchain
- **Exit Criteria**: Certificate approved and signed

#### Phase 9: `fase_9_publicacion`
- **Name**: Publication
- **Duration**: 1-2 business days
- **Responsible**: Admin
- **Actions**:
  - Publish digital passport to public subdomain (passport.sicrep.app)
  - Make certificate publicly downloadable
  - Notify provider via email with login credentials
  - Add to public provider directory
- **Exit Criteria**: Digital passport accessible, provider notified

#### Phase 10: `fase_10_seguimiento`
- **Name**: Monitoring & Follow-up
- **Duration**: Ongoing (2 years or until expiry)
- **Responsible**: Analista seguimiento
- **Actions**:
  - Periodic reviews (quarterly)
  - Track NFC scan activity
  - Monitor ESG metric changes
  - Collect RETC reports
  - Handle non-conformity reports
- **Alerts**:
  - Expiry warning (90, 60, 30 days before)
  - Low NFC scan activity (potential fraud)
  - RETC submission reminders
- **Exit Criteria**: Certification remains valid or transitions to next state

### Final States

#### `vigente` (Valid/Active)
- **Description**: Certification is active and compliant
- **Duration**: Up to 2 years from issuance
- **Provider Capabilities**:
  - Display certificate on website
  - Use SICREP seal in marketing
  - Access digital passport
  - Generate RETC reports
- **Monitoring**: Continuous via fase_10

#### `suspended`
- **Description**: Temporary suspension due to non-compliance
- **Causes**:
  - Missing RETC reports
  - Quality complaints
  - Process changes not reported
  - Failed periodic review
- **Restoration**: Provider must resolve issues and pass re-evaluation

#### `expired`
- **Description**: Validity period ended
- **Actions**:
  - Notify provider 90 days before expiry
  - Offer renewal process
  - Deactivate digital passport after grace period

#### `revoked`
- **Description**: Permanent revocation due to critical violations
- **Causes**:
  - Fraud or misrepresentation
  - Serious environmental violations
  - Failure to resolve suspension issues
- **Consequences**:
  - Blacklisted from future certifications
  - Digital passport removed
  - Public notice on provider directory

#### `rejected`
- **Description**: Request rejected before certification process
- **Causes**:
  - Incomplete documentation
  - Invalid payment
  - Does not meet eligibility criteria
- **Re-application**: Allowed after resolving issues

#### `renewal_requested`
- **Description**: Provider has requested renewal before expiry
- **Process**: Returns to `fase_1_analisis_documental` with expedited review
- **Benefits**:
  - Reduced documentation (if no major changes)
  - Faster processing (historical data available)
  - Discount on renewal fees

## Workflow Rules

### Transitions
- **Forward**: Allowed only when phase requirements are met
- **Backward**: Allowed when issues are found (with audit trail)
- **Skip**: Not allowed (all phases must be completed)

### Role Permissions
| Role | Can Modify | Can View |
|------|-----------|----------|
| Admin | All phases | All |
| Evaluador técnico | Phases 1-2 | All |
| Auditor | Phase 4 | Phases 1-4 |
| Programador NFC | Phase 6 | Phases 1-6 |
| Analista RETC | Phase 7 | Phases 1-7 |
| Director técnico | Phase 8 | All |
| Proveedor | Phase 3 | Own certification only |

### Activity Logging
Every phase transition is logged with:
- Timestamp
- Responsible user
- Previous phase → New phase
- Notes/comments
- Attached documents (if any)

## Metrics & SLAs

### Target Durations
- **Total**: 45-75 business days from approval to certificate
- **Critical Path**: Phases 1→2→4→6 (longest duration)

### Bottleneck Monitoring
- Alert if certification stuck in same phase >20 days
- Weekly report of certifications by phase
- Average time per phase (rolling 30 days)

### Success Rates
- **Approval Rate**: ~75% of requests reach `vigente`
- **Rejection Rate**: ~15% rejected in `reviewing` or Phase 1
- **Suspension Rate**: ~5% suspended during `fase_10`
- **Renewal Rate**: ~85% of expired certifications request renewal
