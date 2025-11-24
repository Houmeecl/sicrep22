# PWA Offline Sync Architecture

This diagram shows the offline-first data flow for the SICREP Progressive Web App, including field evaluations, NFC scans, and background synchronization.

```mermaid
sequenceDiagram
    actor Evaluator
    participant WebApp as Web App<br/>(React PWA)
    participant SW as Service Worker
    participant IDB as IndexedDB
    participant Queue as Sync Queue
    participant API as API Server
    participant DB as PostgreSQL
    participant Storage as Object Storage

    Note over Evaluator,Storage: Scenario 1: Field Evaluation (Offline)

    Evaluator->>WebApp: Navigate to /evaluacion-terreno/:certId
    WebApp->>IDB: Load certification data (cached)
    IDB-->>WebApp: Return cached cert data
    WebApp->>Evaluator: Display evaluation form

    Evaluator->>WebApp: Fill checklist, capture photos
    WebApp->>WebApp: Compress photos (JPEG, max 1.5MB)
    Evaluator->>WebApp: Capture geolocation
    WebApp->>WebApp: Get navigator.geolocation
    Evaluator->>WebApp: Scan NFC tags
    WebApp->>WebApp: Use Web NFC API (Android)
    Evaluator->>WebApp: Capture digital signature
    WebApp->>WebApp: Save canvas as vector path
    Evaluator->>WebApp: Submit evaluation (offline)

    WebApp->>IDB: Store in FIELD_EVALUATIONS store
    IDB-->>WebApp: Saved with status='pending'
    WebApp->>Queue: Register Background Sync task
    Queue-->>WebApp: Task registered
    WebApp->>Evaluator: ✓ Saved locally, will sync when online

    Note over Evaluator,Storage: [Network connection restored]

    SW->>Queue: Background Sync event fired
    Queue->>IDB: Get pending field evaluations
    IDB-->>Queue: Return evaluations with photos
    Queue->>API: POST /api/field-evaluations
    Note right of Queue: Payload includes:<br/>certificationId, location,<br/>checklist, photos (base64),<br/>nfcScans, signature

    API->>API: Validate payload
    API->>API: Check geo-fence (location vs registered address)
    
    loop For each photo
        API->>Storage: Upload photo to GCS
        Storage-->>API: Return photo URL
    end

    API->>DB: Save field evaluation data
    DB-->>API: Evaluation saved
    API->>DB: Update certification workflow phase
    DB-->>API: Phase updated
    API-->>Queue: 200 OK {evaluationId, syncedAt}

    Queue->>IDB: Mark evaluation as synced
    IDB-->>Queue: Updated
    Queue->>WebApp: Show sync complete notification
    WebApp->>Evaluator: ✓ Evaluation synced successfully

    Note over Evaluator,Storage: Scenario 2: NFC Scan (Offline)

    Evaluator->>WebApp: Open NFC scan page
    WebApp->>WebApp: Check NFC capabilities
    alt Android with Web NFC
        WebApp->>WebApp: Use navigator.nfc.scan()
    else iOS
        WebApp->>Evaluator: Show "Tap NFC tag, then scan notification"
        Note right of WebApp: iOS reads NDEF URL records automatically
    else Desktop/Unsupported
        WebApp->>Evaluator: Show QR code scanner fallback
    end

    Evaluator->>WebApp: Scan NFC tag (offline)
    WebApp->>WebApp: Extract tagId, timestamp, location
    WebApp->>IDB: Store in offline-scans store
    IDB-->>WebApp: Saved
    WebApp->>Queue: Register Background Sync task
    WebApp->>Evaluator: ✓ Scan saved locally

    Note over SW,Storage: [Network restored]

    SW->>Queue: Background Sync event
    Queue->>IDB: Get offline scans
    IDB-->>Queue: Return scans
    Queue->>API: POST /api/nfc-validations (batch)
    API->>DB: Save NFC validations
    DB-->>API: Saved
    API->>API: Update NFC tag last scan time
    API-->>Queue: 200 OK
    Queue->>IDB: Delete synced scans
    WebApp->>Evaluator: ✓ X scans synced

    Note over Evaluator,Storage: Scenario 3: PDF Generation (Offline)

    Evaluator->>WebApp: Request certification PDF
    WebApp->>WebApp: Check network status
    alt Online
        WebApp->>API: GET /api/certifications/:id/pdf
        API->>Storage: Fetch existing PDF or generate new
        Storage-->>API: Return PDF blob
        API-->>WebApp: PDF data
        WebApp->>Evaluator: Display/Download PDF
    else Offline
        WebApp->>IDB: Store PDF request in pending-pdfs
        IDB-->>WebApp: Queued
        WebApp->>Queue: Register Background Sync
        WebApp->>Evaluator: ⏳ PDF will generate when online
        
        Note over SW,Storage: [Network restored]
        
        SW->>Queue: Background Sync event
        Queue->>IDB: Get pending PDF requests
        Queue->>API: POST /api/certifications/:id/generate-pdf
        API->>API: Generate PDF with jsPDF + html2canvas
        API->>Storage: Upload PDF to GCS
        API->>DB: Save PDF metadata
        API-->>Queue: 200 OK {pdfUrl}
        Queue->>IDB: Cache PDF blob
        Queue->>WebApp: Notify PDF ready
        WebApp->>Evaluator: ✓ PDF ready for download
    end

    Note over Evaluator,Storage: Scenario 4: Cache Management

    WebApp->>SW: Install new version
    SW->>SW: Compare cache version
    SW->>SW: Delete old caches
    SW->>SW: Precache critical routes
    SW-->>WebApp: Ready
    WebApp->>Evaluator: App updated, please refresh

    WebApp->>IDB: Periodic cleanup (old data >90 days)
    IDB->>IDB: Delete expired cached certifications
    IDB->>IDB: Delete synced offline scans >30 days
    IDB-->>WebApp: Cleanup complete
```

## IndexedDB Schema (v2)

### Database: `SICREP_OfflineDB`
**Version**: 2 (upgrade from v1 adds field evaluations)

### Object Stores

#### 1. `offline-scans`
```typescript
interface OfflineScan {
  id: string; // UUID
  tagId: string; // NFC tag UID
  timestamp: number; // Unix timestamp
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  scanType: 'nfc' | 'qr';
  deviceInfo: {
    userAgent: string;
    platform: string;
  };
  status: 'pending' | 'synced';
  syncedAt?: number;
  createdAt: number;
}
```
**Indexes**: 
- `status` (for filtering pending scans)
- `createdAt` (for cleanup)

#### 2. `pending-pdfs`
```typescript
interface PendingPDF {
  id: string; // UUID
  certificationId: string;
  requestedAt: number;
  options?: {
    includeESG: boolean;
    includeNFCTags: boolean;
    language: 'es' | 'en';
  };
  status: 'pending' | 'generating' | 'complete' | 'failed';
  pdfBlob?: Blob; // Cached PDF once generated
  error?: string;
  retryCount: number;
  syncedAt?: number;
}
```
**Indexes**:
- `certificationId` (unique)
- `status`

#### 3. `cached-certifications`
```typescript
interface CachedCertification {
  id: string; // Certification ID
  data: {
    // Full certification object
    code: string;
    provider: object;
    currentPhase: string;
    documents: array;
    esgMetrics: object;
    // ... full cert data
  };
  cachedAt: number;
  expiresAt: number; // Auto-expire after 24 hours
}
```
**Indexes**:
- `expiresAt` (for cleanup)

#### 4. `cached-esg-metrics`
```typescript
interface CachedESGMetric {
  certificationId: string; // Primary key
  metrics: {
    recyclability: number;
    carbonFootprint: number;
    waterUsage: number;
    // ... all ESG metrics
  };
  cachedAt: number;
  expiresAt: number;
}
```
**Indexes**:
- `expiresAt`

#### 5. `FIELD_EVALUATIONS` (NEW in v2)
```typescript
interface FieldEvaluation {
  id: string; // UUID
  certificationId: string;
  evaluatorId: string;
  visitDate: number; // Unix timestamp
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    address?: string; // Reverse geocoded
  };
  checklist: Array<{
    questionId: string;
    question: string;
    answer: 'yes' | 'no' | 'na' | 'partial';
    notes?: string;
    photoIds?: string[]; // References to photos array
  }>;
  photos: Array<{
    id: string; // UUID
    blob: Blob; // JPEG compressed, max 1.5MB
    thumbnail: Blob; // Small preview (200px wide)
    capturedAt: number;
    location?: { latitude: number; longitude: number };
    description?: string;
  }>;
  nfcScans: Array<{
    tagId: string;
    scannedAt: number;
    location?: { latitude: number; longitude: number };
    validationResult?: 'valid' | 'invalid' | 'unknown';
  }>;
  signature?: {
    representativeName: string;
    representativeRut: string;
    vectorPath: string; // SVG path data
    signedAt: number;
  };
  status: 'draft' | 'pending' | 'synced' | 'failed';
  syncedAt?: number;
  error?: string;
  retryCount: number;
  createdAt: number;
  updatedAt: number;
}
```
**Indexes**:
- `certificationId`
- `status`
- `visitDate`
- `syncedAt`

## Background Sync Configuration

### Sync Tags
```javascript
// Service Worker registration
navigator.serviceWorker.ready.then(registration => {
  // Register sync tasks
  registration.sync.register('sync-offline-scans');
  registration.sync.register('sync-field-evaluations');
  registration.sync.register('sync-pending-pdfs');
});
```

### Sync Handlers (in Service Worker)
```javascript
self.addEventListener('sync', event => {
  switch(event.tag) {
    case 'sync-offline-scans':
      event.waitUntil(syncOfflineScans());
      break;
    case 'sync-field-evaluations':
      event.waitUntil(syncFieldEvaluations());
      break;
    case 'sync-pending-pdfs':
      event.waitUntil(syncPendingPDFs());
      break;
  }
});
```

### Retry Strategy
- **Max Retries**: 3 attempts
- **Backoff**: Exponential (2s, 10s, 30s)
- **Failure Handling**: Store error message, allow manual retry

## Caching Strategy

### API Responses
- **Strategy**: Network-first with 5-second timeout, fallback to cache
- **Cache Duration**: 5 minutes (staleTime)
- **Cached Endpoints**:
  - `/api/certifications/:id` (full cert data)
  - `/api/certifications/:id/esg-metrics`
  - `/api/providers/:id`
  - `/api/nfc-tags/:tagId`

### Static Assets
- **Strategy**: Cache-first with network fallback
- **Assets**:
  - JavaScript bundles
  - CSS stylesheets
  - Images, icons
  - Fonts (Inter, JetBrains Mono)
- **Version Control**: Cache cleared on Service Worker update

### Documents & PDFs
- **Strategy**: Network-only (always fetch fresh)
- **Reason**: Large file sizes, need latest version
- **Exception**: Pending PDFs stored in IndexedDB until synced

## Offline Capability Matrix

| Feature | Offline Support | Sync Mechanism |
|---------|----------------|----------------|
| View certifications | ✅ Full (cached) | - |
| Submit field evaluation | ✅ Full (IndexedDB) | Background Sync |
| Scan NFC tags | ✅ Full (Web NFC) | Background Sync |
| Generate PDF reports | ⏳ Queued (generated when online) | Background Sync |
| Upload documents | ❌ Requires connection | - |
| Approve/reject phases | ❌ Requires connection | - |
| Send emails | ❌ Requires connection | - |
| View digital passport | ⏳ Limited (cached data only) | - |

## Performance Considerations

### Photo Compression
```javascript
// Compress photos before storing in IndexedDB
async function compressPhoto(file: File): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const img = await createImageBitmap(file);
  
  // Max dimensions: 1920x1080
  let width = img.width;
  let height = img.height;
  const maxWidth = 1920;
  const maxHeight = 1080;
  
  if (width > maxWidth) {
    height = (height * maxWidth) / width;
    width = maxWidth;
  }
  if (height > maxHeight) {
    width = (width * maxHeight) / height;
    height = maxHeight;
  }
  
  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);
  
  // Convert to JPEG with 0.85 quality
  return new Promise(resolve => {
    canvas.toBlob(blob => resolve(blob!), 'image/jpeg', 0.85);
  });
}
```

### Storage Limits
- **IndexedDB**: ~50MB on mobile, ~100MB on desktop (browser-dependent)
- **Field Evaluation**: ~10-15 MB per evaluation (10 photos @ 1.5MB each)
- **Max Stored Evaluations**: ~5-7 offline evaluations before sync required
- **Cleanup Strategy**: Auto-delete synced evaluations >30 days old

### Network Detection
```javascript
// Detect network status
window.addEventListener('online', () => {
  // Trigger background sync
  navigator.serviceWorker.ready.then(reg => {
    reg.sync.register('sync-all');
  });
  
  // Show toast notification
  toast({ title: 'Back online', description: 'Syncing pending data...' });
});

window.addEventListener('offline', () => {
  toast({ title: 'Offline mode', description: 'Changes will sync when online' });
});
```

## Security Considerations

### Data Encryption
- IndexedDB data is **not encrypted at rest** in browser
- Sensitive data (passwords, API keys) should **never** be stored in IndexedDB
- Photos and signatures are **not considered sensitive** (no PII)
- Geolocation data has **explicit user consent** (browser permission)

### Sync Authentication
- Background Sync requests include **session cookies** (HTTP-only, secure)
- API validates session before accepting synced data
- Expired sessions → sync fails → user must re-login

### Data Integrity
- Each synced item has **checksum** (SHA-256 hash)
- Server validates checksum before accepting data
- Prevents tampering during offline storage

## Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Service Worker | ✅ 40+ | ✅ 44+ | ✅ 11.1+ | ✅ 17+ |
| Background Sync | ✅ 49+ | ❌ (manual sync) | ❌ (manual sync) | ✅ 79+ |
| IndexedDB | ✅ 24+ | ✅ 16+ | ✅ 10+ | ✅ 12+ |
| Web NFC | ✅ 89+ (Android only) | ❌ | ❌ (NDEF URLs only) | ❌ |
| Geolocation | ✅ | ✅ | ✅ | ✅ |
| Camera API | ✅ | ✅ | ✅ 14.3+ | ✅ |

### Fallback Strategies
- **No Background Sync**: Manual sync button, periodic polling
- **No Web NFC**: QR code scanner fallback
- **No Camera API**: File input for photo upload
- **No Geolocation**: Manual address entry

## Testing Strategies

### Offline Simulation
```javascript
// Simulate offline mode in dev tools
if (navigator.serviceWorker.controller) {
  // Enable offline mode
  self.addEventListener('fetch', event => {
    event.respondWith(caches.match(event.request));
  });
}
```

### Sync Testing
1. Disable network in browser DevTools
2. Create field evaluation with photos
3. Verify data saved in IndexedDB
4. Re-enable network
5. Verify Background Sync triggered
6. Check API received data correctly
7. Confirm IndexedDB cleaned up synced data

### Edge Cases
- **Partial Sync**: Some photos upload, others fail → retry failed items only
- **Concurrent Edits**: User modifies evaluation while sync in progress → last write wins
- **Storage Quota**: IndexedDB full → show warning, require sync before new data
- **Expired Session**: Sync fails → prompt user to re-login, preserve data
