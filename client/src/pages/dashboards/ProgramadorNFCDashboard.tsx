import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Cpu, PlayCircle, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';

export default function ProgramadorNFCDashboard() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);

  const { data: workflows = [], isLoading } = useQuery({
    queryKey: ['/api/nfc-programming/workflows'],
    queryFn: async () => {
      const response = await apiRequest('/api/nfc-programming/workflows', { method: 'GET' });
      return response;
    },
  });

  const { data: selectedWorkflowData } = useQuery({
    queryKey: ['/api/nfc-programming/workflows', selectedWorkflow],
    queryFn: async () => {
      if (!selectedWorkflow) return null;
      const response = await apiRequest(`/api/nfc-programming/workflows/${selectedWorkflow}`, { method: 'GET' });
      return response;
    },
    enabled: !!selectedWorkflow,
  });

  const startWorkflowMutation = useMutation({
    mutationFn: async (workflowId: string) => {
      return apiRequest(`/api/nfc-programming/workflows/${workflowId}/start`, { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/nfc-programming/workflows'] });
    },
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
      pendiente: 'outline',
      en_proceso: 'default',
      programado: 'secondary',
      validado: 'default',
      error: 'destructive',
      cancelado: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'en_proceso':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'validado':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Cpu className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6" data-testid="dashboard-programador-nfc">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2 mb-2">
          <Cpu className="w-8 h-8" />
          Gestión de Programación NFC
        </h1>
        <p className="text-muted-foreground">
          Administra workflows de programación de tags NFC con seguimiento en tiempo real
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Workflows Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workflows.filter((w: any) => w.status === 'en_proceso').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workflows.filter((w: any) => w.status === 'validado').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tags Programados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {workflows.reduce((acc: number, w: any) => acc + (w.tagsProgrammed || 0), 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tasa de Éxito</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {workflows.length > 0
                ? Math.round(
                    (workflows.reduce((acc: number, w: any) => acc + (w.tagsProgrammed || 0), 0) /
                      workflows.reduce((acc: number, w: any) => acc + w.totalTags, 0)) *
                      100
                  )
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Workflows Recientes</CardTitle>
            <CardDescription>Listado de workflows de programación NFC</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Cargando workflows...</div>
            ) : workflows.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No hay workflows registrados</div>
            ) : (
              <div className="space-y-3">
                {workflows.map((workflow: any) => (
                  <div
                    key={workflow.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover-elevate cursor-pointer"
                    onClick={() => setSelectedWorkflow(workflow.id)}
                    data-testid={`workflow-item-${workflow.id}`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      {getStatusIcon(workflow.status)}
                      <div>
                        <div className="font-medium">{workflow.workflowCode}</div>
                        <div className="text-sm text-muted-foreground">
                          {workflow.totalTags} tags • Método: {workflow.method}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-sm font-medium">{workflow.tagsProgrammed}/{workflow.totalTags}</div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round((workflow.tagsProgrammed / workflow.totalTags) * 100)}%
                        </div>
                      </div>
                      {getStatusBadge(workflow.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalles del Workflow</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedWorkflowData ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Código</label>
                  <p className="font-mono text-sm">{selectedWorkflowData.workflow.workflowCode}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Estado</label>
                  <p>{getStatusBadge(selectedWorkflowData.workflow.status)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Progreso</label>
                  <div className="w-full bg-muted rounded-full h-2 mt-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${selectedWorkflowData.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{selectedWorkflowData.progress}% completado</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Tasa de Éxito</label>
                  <p>{selectedWorkflowData.successRate}%</p>
                </div>
                {selectedWorkflowData.estimatedTimeRemaining && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Tiempo Estimado</label>
                    <p>{selectedWorkflowData.estimatedTimeRemaining} minutos</p>
                  </div>
                )}
                {selectedWorkflowData.workflow.status === 'pendiente' && (
                  <Button
                    onClick={() => startWorkflowMutation.mutate(selectedWorkflowData.workflow.id)}
                    disabled={startWorkflowMutation.isPending}
                    className="w-full"
                    data-testid="button-start-workflow"
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Iniciar Workflow
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">Selecciona un workflow para ver detalles</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
