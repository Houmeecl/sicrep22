import { storage } from "../storage";
import { NFCGenerator } from "../core/nfc/generator";
import { NFCValidators } from "../core/nfc/validators";
import { WorkflowStateMachine, WorkflowContext } from "../core/nfc/workflowMachine";
import { StrategyFactory } from "../core/nfc/strategies";
import type { 
  NFCProgrammingWorkflow, 
  NFCProgrammingLog,
  InsertNFCProgrammingWorkflow,
  InsertNFCProgrammingLog,
} from "@shared/schema";

export interface CreateWorkflowInput {
  providerId: string;
  batchId?: string;
  packageId?: string;
  programmerId: string;
  method: string;
  totalTags: number;
  location?: string;
  equipment?: string;
  notes?: string;
}

export interface ProgramTagInput {
  workflowId: string;
  tagUid: string;
  sequenceNumber: number;
  data?: string;
}

export interface ValidateWorkflowInput {
  workflowId: string;
  validatedBy: string;
}

export class NFCProgrammingService {
  async createWorkflow(input: CreateWorkflowInput): Promise<NFCProgrammingWorkflow> {
    // Validar datos del workflow
    const validation = NFCValidators.validateWorkflowData({
      providerId: input.providerId,
      totalTags: input.totalTags,
      method: input.method,
    });

    if (!validation.valid) {
      throw new Error(`Validación fallida: ${validation.errors.join(', ')}`);
    }

    // Validar batch size según método
    const batchValidation = NFCValidators.validateBatchSize(input.method, input.totalTags);
    if (!batchValidation.valid) {
      throw new Error(batchValidation.errors.join(', '));
    }

    // Generar código único del workflow
    const workflowCode = NFCGenerator.generateWorkflowCode({
      providerId: input.providerId,
    });

    // Estimar duración
    const strategy = StrategyFactory.getStrategy(input.method);
    if (!strategy) {
      throw new Error(`Método de programación no soportado: ${input.method}`);
    }

    const estimatedDuration = Math.ceil(input.totalTags * strategy.estimatedTimePerTag / 60);

    const workflowData: InsertNFCProgrammingWorkflow = {
      workflowCode,
      providerId: input.providerId,
      batchId: input.batchId,
      packageId: input.packageId,
      programmerId: input.programmerId,
      method: input.method as any,
      status: 'pendiente' as any,
      totalTags: input.totalTags,
      tagsProgrammed: 0,
      tagsValidated: 0,
      tagsFailed: 0,
      estimatedDuration,
      location: input.location,
      equipment: input.equipment,
      notes: input.notes,
    };

    const workflow = await storage.createNFCProgrammingWorkflow(workflowData);

    await storage.createActivity({
      type: 'nfc_workflow_created',
      title: `Workflow NFC ${workflowCode} creado`,
      description: `${input.totalTags} tags programados con método ${input.method}`,
      userId: input.programmerId,
      relatedId: workflow.id,
      status: 'success',
    });

    return workflow;
  }

  async startWorkflow(workflowId: string): Promise<NFCProgrammingWorkflow> {
    const workflow = await storage.getNFCProgrammingWorkflow(workflowId);
    if (!workflow) {
      throw new Error('Workflow no encontrado');
    }

    if (!WorkflowStateMachine.canTransition(workflow.status as any, 'iniciar', this.getContext(workflow))) {
      throw new Error(`No se puede iniciar workflow en estado ${workflow.status}`);
    }

    const newStatus = WorkflowStateMachine.transition(workflow.status as any, 'iniciar', this.getContext(workflow));
    if (!newStatus) {
      throw new Error('Transición de estado inválida');
    }

    const updated = await storage.updateNFCProgrammingWorkflow(workflowId, {
      status: newStatus as any,
    }) as NFCProgrammingWorkflow;
    
    if (updated) {
      await storage.updateNFCProgrammingWorkflow(workflowId, {
        status: newStatus as any,
      });
    }
    
    return updated;
  }

  async programTag(input: ProgramTagInput): Promise<NFCProgrammingLog> {
    const workflow = await storage.getNFCProgrammingWorkflow(input.workflowId);
    if (!workflow) {
      throw new Error('Workflow no encontrado');
    }

    const validation = NFCValidators.validateTagUID(input.tagUid);
    if (!validation.valid) {
      throw new Error(validation.errors.join(', '));
    }

    try {
      const tagData = NFCGenerator.createTagData('batch', workflow.batchId || '', {
        workflowCode: workflow.workflowCode,
      });

      const logData: InsertNFCProgrammingLog = {
        workflowId: input.workflowId,
        tagUid: input.tagUid,
        sequenceNumber: input.sequenceNumber,
        action: 'write',
        status: 'success',
        dataWritten: input.data,
        verificationHash: NFCGenerator.generateVerificationHash(input.tagUid, input.data || ''),
        retryCount: 0,
        programmingTime: Math.random() * 1000,
        signalStrength: -30 - Math.random() * 50,
      };

      const log = await storage.createNFCProgrammingLog(logData);

      const updatedWorkflow = await storage.updateNFCProgrammingWorkflow(input.workflowId, {
        tagsProgrammed: (workflow.tagsProgrammed || 0) + 1,
      });

      if (updatedWorkflow && updatedWorkflow.tagsProgrammed === updatedWorkflow.totalTags) {
        const newStatus = WorkflowStateMachine.transition(
          workflow.status as any,
          'completar_programacion',
          this.getContext(updatedWorkflow)
        );
        if (newStatus) {
          await storage.updateNFCProgrammingWorkflow(input.workflowId, {
            status: newStatus as any,
          });
        }
      }

      return log;
    } catch (error: any) {
      const logData: InsertNFCProgrammingLog = {
        workflowId: input.workflowId,
        tagUid: input.tagUid,
        sequenceNumber: input.sequenceNumber,
        action: 'write',
        status: 'failed',
        errorMessage: error.message,
        retryCount: 1,
      };

      const log = await storage.createNFCProgrammingLog(logData);

      await storage.updateNFCProgrammingWorkflow(input.workflowId, {
        tagsFailed: (workflow.tagsFailed || 0) + 1,
      });

      throw error;
    }
  }

  async validateWorkflow(input: ValidateWorkflowInput): Promise<NFCProgrammingWorkflow> {
    const workflow = await storage.getNFCProgrammingWorkflow(input.workflowId);
    if (!workflow) {
      throw new Error('Workflow no encontrado');
    }

    const context = this.getContext(workflow);
    if (!WorkflowStateMachine.canTransition(workflow.status as any, 'validar', context)) {
      throw new Error(`No se puede validar workflow en estado ${workflow.status}`);
    }

    const newStatus = WorkflowStateMachine.transition(workflow.status as any, 'validar', context);
    if (!newStatus) {
      throw new Error('Validación fallida - no se cumple la tasa de éxito requerida');
    }

    return await storage.updateNFCProgrammingWorkflow(input.workflowId, {
      status: newStatus as any,
      validatedBy: input.validatedBy,
      actualDuration: workflow.startedAt
        ? Math.round((new Date().getTime() - new Date(workflow.startedAt).getTime()) / 60000)
        : undefined,
    }) as NFCProgrammingWorkflow;
  }

  async cancelWorkflow(workflowId: string): Promise<NFCProgrammingWorkflow> {
    const workflow = await storage.getNFCProgrammingWorkflow(workflowId);
    if (!workflow) {
      throw new Error('Workflow no encontrado');
    }

    if (WorkflowStateMachine.isTerminalState(workflow.status as any)) {
      throw new Error(`No se puede cancelar workflow en estado terminal: ${workflow.status}`);
    }

    return await storage.updateNFCProgrammingWorkflow(workflowId, {
      status: 'cancelado' as any,
    }) as NFCProgrammingWorkflow;
  }

  async getWorkflowProgress(workflowId: string): Promise<{
    workflow: NFCProgrammingWorkflow;
    progress: number;
    successRate: number;
    estimatedTimeRemaining: number | null;
    logs: NFCProgrammingLog[];
  }> {
    const workflow = await storage.getNFCProgrammingWorkflow(workflowId);
    if (!workflow) {
      throw new Error('Workflow no encontrado');
    }

    const context = this.getContext(workflow);
    const logs = await storage.getNFCProgrammingLogsByWorkflow(workflowId);

    return {
      workflow,
      progress: WorkflowStateMachine.calculateProgress(context),
      successRate: WorkflowStateMachine.calculateSuccessRate(context),
      estimatedTimeRemaining: WorkflowStateMachine.getEstimatedTimeRemaining(
        context,
        workflow.actualDuration || 0
      ),
      logs,
    };
  }

  async getWorkflowsByProvider(providerId: string): Promise<NFCProgrammingWorkflow[]> {
    return await storage.getNFCProgrammingWorkflowsByProvider(providerId);
  }

  async getWorkflowsByStatus(status: string): Promise<NFCProgrammingWorkflow[]> {
    return await storage.getNFCProgrammingWorkflowsByStatus(status);
  }

  async getAllWorkflows(): Promise<NFCProgrammingWorkflow[]> {
    return await storage.getAllNFCProgrammingWorkflows();
  }

  private getContext(workflow: NFCProgrammingWorkflow): WorkflowContext {
    return {
      totalTags: workflow.totalTags,
      tagsProgrammed: workflow.tagsProgrammed || 0,
      tagsValidated: workflow.tagsValidated || 0,
      tagsFailed: workflow.tagsFailed || 0,
      method: workflow.method,
    };
  }
}

export const nfcProgrammingService = new NFCProgrammingService();
