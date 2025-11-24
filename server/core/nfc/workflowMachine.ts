export type WorkflowState = 
  | 'pendiente'
  | 'en_proceso'
  | 'programado'
  | 'validado'
  | 'error'
  | 'cancelado';

export type WorkflowEvent = 
  | 'iniciar'
  | 'programar_tag'
  | 'completar_programacion'
  | 'validar'
  | 'reportar_error'
  | 'cancelar';

export interface WorkflowTransition {
  from: WorkflowState;
  to: WorkflowState;
  event: WorkflowEvent;
  guard?: (context: WorkflowContext) => boolean;
}

export interface WorkflowContext {
  totalTags: number;
  tagsProgrammed: number;
  tagsValidated: number;
  tagsFailed: number;
  method: string;
}

export class WorkflowStateMachine {
  private static transitions: WorkflowTransition[] = [
    {
      from: 'pendiente',
      to: 'en_proceso',
      event: 'iniciar',
    },
    {
      from: 'en_proceso',
      to: 'programado',
      event: 'completar_programacion',
      guard: (ctx) => ctx.tagsProgrammed >= ctx.totalTags,
    },
    {
      from: 'en_proceso',
      to: 'error',
      event: 'reportar_error',
      guard: (ctx) => ctx.tagsFailed > ctx.totalTags * 0.1,
    },
    {
      from: 'programado',
      to: 'validado',
      event: 'validar',
      guard: (ctx) => ctx.tagsValidated >= ctx.tagsProgrammed * 0.9,
    },
    {
      from: 'pendiente',
      to: 'cancelado',
      event: 'cancelar',
    },
    {
      from: 'en_proceso',
      to: 'cancelado',
      event: 'cancelar',
    },
    {
      from: 'error',
      to: 'en_proceso',
      event: 'iniciar',
    },
  ];

  static canTransition(
    currentState: WorkflowState,
    event: WorkflowEvent,
    context: WorkflowContext
  ): boolean {
    const transition = this.transitions.find(
      t => t.from === currentState && t.event === event
    );

    if (!transition) {
      return false;
    }

    if (transition.guard) {
      return transition.guard(context);
    }

    return true;
  }

  static transition(
    currentState: WorkflowState,
    event: WorkflowEvent,
    context: WorkflowContext
  ): WorkflowState | null {
    const transition = this.transitions.find(
      t => t.from === currentState && t.event === event
    );

    if (!transition) {
      return null;
    }

    if (transition.guard && !transition.guard(context)) {
      return null;
    }

    return transition.to;
  }

  static getAvailableEvents(state: WorkflowState): WorkflowEvent[] {
    return this.transitions
      .filter(t => t.from === state)
      .map(t => t.event);
  }

  static isTerminalState(state: WorkflowState): boolean {
    return state === 'validado' || state === 'cancelado';
  }

  static calculateProgress(context: WorkflowContext): number {
    if (context.totalTags === 0) return 0;
    return Math.round((context.tagsProgrammed / context.totalTags) * 100);
  }

  static calculateSuccessRate(context: WorkflowContext): number {
    const totalProcessed = context.tagsProgrammed + context.tagsFailed;
    if (totalProcessed === 0) return 100;
    return Math.round((context.tagsProgrammed / totalProcessed) * 100);
  }

  static getEstimatedTimeRemaining(
    context: WorkflowContext,
    actualDurationMinutes: number
  ): number | null {
    if (context.tagsProgrammed === 0) return null;
    
    const avgTimePerTag = actualDurationMinutes / context.tagsProgrammed;
    const remainingTags = context.totalTags - context.tagsProgrammed;
    
    return Math.ceil(remainingTags * avgTimePerTag);
  }
}
