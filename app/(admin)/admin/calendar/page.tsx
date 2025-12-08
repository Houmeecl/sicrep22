'use client'

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/app/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/app/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { useToast } from "@/app/hooks/use-toast";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface CalendarEvent {
  id?: string;
  title: string;
  startDateTime: Date;
  endDateTime: Date;
  description?: string;
}

export default function CalendarManagement() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    certificationId: "",
    providerName: "",
    evaluatorEmail: "",
    providerEmail: "",
    scheduledDate: "",
    evaluationType: "inicial",
    notes: ""
  });

  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: ['/api/calendar/events'],
  });

  const { data: calendarStatus } = useQuery<{ connected: boolean }>({
    queryKey: ['/api/calendar/status'],
  });

  const scheduleMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/calendar/schedule-evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          scheduledDate: new Date(data.scheduledDate).toISOString()
        })
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Éxito",
        description: "Evaluación programada correctamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar/events'] });
      setFormData({
        certificationId: "",
        providerName: "",
        evaluatorEmail: "",
        providerEmail: "",
        scheduledDate: "",
        evaluationType: "inicial",
        notes: ""
      });
      setIsOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo programar la evaluación",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = () => {
    if (!formData.certificationId || !formData.providerName || !formData.evaluatorEmail || 
        !formData.providerEmail || !formData.scheduledDate || !formData.evaluationType) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa todos los campos obligatorios",
        variant: "destructive",
      });
      return;
    }
    scheduleMutation.mutate(formData);
  };

  if (!calendarStatus?.connected) {
    return (
      <Card className="max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            Calendario no conectado
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Google Calendar no está configurado. Por favor, verifica que el dominio esté verificado en Resend y que Google Calendar esté conectado.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Calendario</h1>
          <p className="text-muted-foreground mt-2">Programa evaluaciones y citas de acreditación REP</p>
        </div>
        <Button onClick={() => setIsOpen(true)} size="lg" data-testid="button-new-evaluation">
          <Calendar className="w-4 h-4 mr-2" />
          Nueva Evaluación
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Próximas Evaluaciones</CardTitle>
          <CardDescription>
            {events.length === 0 
              ? "No hay evaluaciones programadas" 
              : `${events.length} evaluación(es) próxima(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Cargando eventos...</p>
          ) : events.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay evaluaciones programadas. Crea una nueva para comenzar.
            </p>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="border rounded-lg p-4 hover-elevate">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{event.title}</h3>
                      {event.description && (
                        <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                          {event.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {format(new Date(event.startDateTime), "PPp", { locale: es })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Programar Evaluación</DialogTitle>
            <DialogDescription>
              Crea una nueva cita de evaluación para acreditación REP
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="certification-id">ID de Certificación *</Label>
              <Input
                id="certification-id"
                placeholder="Ej: SICREP-CL-2025-000001"
                value={formData.certificationId}
                onChange={(e) => setFormData({ ...formData, certificationId: e.target.value })}
                data-testid="input-certification-id"
              />
            </div>

            <div>
              <Label htmlFor="provider-name">Nombre del Proveedor *</Label>
              <Input
                id="provider-name"
                placeholder="Ej: Envases del Norte S.A."
                value={formData.providerName}
                onChange={(e) => setFormData({ ...formData, providerName: e.target.value })}
                data-testid="input-provider-name"
              />
            </div>

            <div>
              <Label htmlFor="evaluator-email">Email del Evaluador *</Label>
              <Input
                id="evaluator-email"
                type="email"
                placeholder="evaluador@sicrep.com"
                value={formData.evaluatorEmail}
                onChange={(e) => setFormData({ ...formData, evaluatorEmail: e.target.value })}
                data-testid="input-evaluator-email"
              />
            </div>

            <div>
              <Label htmlFor="provider-email">Email del Proveedor *</Label>
              <Input
                id="provider-email"
                type="email"
                placeholder="contacto@proveedor.com"
                value={formData.providerEmail}
                onChange={(e) => setFormData({ ...formData, providerEmail: e.target.value })}
                data-testid="input-provider-email"
              />
            </div>

            <div>
              <Label htmlFor="scheduled-date">Fecha y Hora *</Label>
              <Input
                id="scheduled-date"
                type="datetime-local"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                data-testid="input-scheduled-date"
              />
            </div>

            <div>
              <Label htmlFor="evaluation-type">Tipo de Evaluación *</Label>
              <Select value={formData.evaluationType} onValueChange={(value) => setFormData({ ...formData, evaluationType: value })}>
                <SelectTrigger id="evaluation-type" data-testid="select-evaluation-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inicial">Evaluación Inicial</SelectItem>
                  <SelectItem value="seguimiento">Evaluación de Seguimiento</SelectItem>
                  <SelectItem value="recertificacion">Evaluación de Recertificación</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Notas (opcional)</Label>
              <textarea
                id="notes"
                placeholder="Notas adicionales para la evaluación"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full h-24 px-3 py-2 border rounded-md text-sm"
                data-testid="textarea-notes"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)} data-testid="button-cancel">
              Cancelar
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={scheduleMutation.isPending}
              data-testid="button-schedule"
            >
              {scheduleMutation.isPending ? "Programando..." : "Programar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
