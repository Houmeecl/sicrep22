import { Request, Response, Router } from 'express';
import { nfcProgrammingService } from '../services/nfcProgrammingService';
import { z } from 'zod';

const router = Router();

const requireAuth = (req: Request, res: Response, next: Function) => {
  if (!req.session?.user) {
    return res.status(401).json({ message: 'Autenticación requerida' });
  }
  next();
};

const requireRole = (...roles: string[]) => (req: Request, res: Response, next: Function) => {
  if (!req.session?.user || !roles.includes(req.session.user.role)) {
    return res.status(403).json({ message: 'Permiso denegado' });
  }
  next();
};

// ========== CREATE WORKFLOW ==========
router.post('/workflows', requireAuth, requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
  try {
    const input = {
      providerId: req.body.providerId,
      batchId: req.body.batchId,
      packageId: req.body.packageId,
      programmerId: req.session.user!.id,
      method: req.body.method,
      totalTags: req.body.totalTags,
      location: req.body.location,
      equipment: req.body.equipment,
      notes: req.body.notes,
    };

    const workflow = await nfcProgrammingService.createWorkflow(input);
    res.status(201).json(workflow);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== START WORKFLOW ==========
router.post('/workflows/:id/start', requireAuth, requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
  try {
    const workflow = await nfcProgrammingService.startWorkflow(req.params.id);
    res.json(workflow);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== PROGRAM TAG ==========
router.post('/workflows/:id/program-tag', requireAuth, requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
  try {
    const log = await nfcProgrammingService.programTag({
      workflowId: req.params.id,
      tagUid: req.body.tagUid,
      sequenceNumber: req.body.sequenceNumber,
      data: req.body.data,
    });
    res.status(201).json(log);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== VALIDATE WORKFLOW ==========
router.post('/workflows/:id/validate', requireAuth, requireRole('admin', 'auditor', 'evaluador'), async (req: Request, res: Response) => {
  try {
    const workflow = await nfcProgrammingService.validateWorkflow({
      workflowId: req.params.id,
      validatedBy: req.session.user!.id,
    });
    res.json(workflow);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== CANCEL WORKFLOW ==========
router.post('/workflows/:id/cancel', requireAuth, requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
  try {
    const workflow = await nfcProgrammingService.cancelWorkflow(req.params.id);
    res.json(workflow);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== GET WORKFLOW ==========
router.get('/workflows/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const workflow = await nfcProgrammingService.getWorkflowProgress(req.params.id);
    res.json(workflow);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// ========== GET ALL WORKFLOWS ==========
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { providerId, status } = req.query;
    let workflows;

    if (providerId) {
      workflows = await nfcProgrammingService.getWorkflowsByProvider(providerId as string);
    } else if (status) {
      workflows = await nfcProgrammingService.getWorkflowsByStatus(status as string);
    } else {
      workflows = await nfcProgrammingService.getAllWorkflows();
    }

    res.json(workflows);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
