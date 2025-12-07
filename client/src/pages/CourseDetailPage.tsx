import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { 
  BookOpen, Clock, GraduationCap, Play, CheckCircle2, 
  ArrowLeft, Video, FileText, HelpCircle, ClipboardList,
  ChevronRight, Lock, Sparkles, Send, Loader2
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useParams, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

interface Lesson {
  id: string;
  title: string;
  description?: string;
  type: "video" | "documento" | "quiz" | "tarea";
  orderIndex: number;
  videoUrl?: string;
  documentUrl?: string;
  content?: string;
  durationMinutes: number;
  isPublished: boolean;
  progress?: {
    id: string;
    isCompleted: boolean;
    watchedSeconds: number;
  } | null;
}

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  durationMinutes: number;
  totalLessons: number;
  isPublished: boolean;
  isMandatory: boolean;
  lessons: Lesson[];
  enrollment?: {
    id: string;
    progressPercent: number;
    lessonsCompleted: number;
    completedAt?: string;
  } | null;
}

const lessonTypeIcons: Record<string, typeof Video> = {
  video: Video,
  documento: FileText,
  quiz: HelpCircle,
  tarea: ClipboardList
};

const lessonTypeLabels: Record<string, string> = {
  video: "Video",
  documento: "Documento",
  quiz: "Evaluación",
  tarea: "Tarea"
};

const levelLabels: Record<string, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado"
};

const categoryLabels: Record<string, string> = {
  auditoria_interna: "Auditoría Interna",
  normativa_rep: "Normativa REP",
  sostenibilidad: "Sostenibilidad",
  gestion_residuos: "Gestión de Residuos",
  certificaciones: "Certificaciones",
  seguridad_laboral: "Seguridad Laboral"
};

export default function CourseDetailPage() {
  const { goBack } = useBackNavigation();
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [aiQuestion, setAiQuestion] = useState("");

  const { data: course, isLoading } = useQuery<CourseDetail>({
    queryKey: ["/api/courses", id],
    enabled: !!id
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/courses/${id}/enroll`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id] });
      toast({
        title: "Inscripción exitosa",
        description: "Te has inscrito en el curso correctamente"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo inscribir en el curso",
        variant: "destructive"
      });
    }
  });

  const markCompleteMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      return apiRequest("POST", `/api/lessons/${lessonId}/progress`, { isCompleted: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id] });
      toast({
        title: "Lección completada",
        description: "Tu progreso ha sido guardado"
      });
    }
  });

  const aiExplainMutation = useMutation({
    mutationFn: async (question: string) => {
      const res = await apiRequest("POST", "/api/courses/ai/explain", { 
        concept: question,
        context: course?.title || "normativa REP"
      });
      return res.json();
    }
  });

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-32" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-6">
        <Button onClick={() => goBack()} variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Curso no encontrado</h3>
            <p className="text-muted-foreground">
              El curso que buscas no existe o no está disponible
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isEnrolled = !!course.enrollment;
  const currentLessonIndex = course.lessons.findIndex(l => !l.progress?.isCompleted);
  const nextLesson = currentLessonIndex >= 0 ? course.lessons[currentLessonIndex] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button onClick={() => goBack()} variant="ghost" size="sm" data-testid="button-back-course">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary">{categoryLabels[course.category] || course.category}</Badge>
              <Badge variant="outline">{levelLabels[course.level] || course.level}</Badge>
              {course.isMandatory && <Badge variant="destructive">Obligatorio</Badge>}
            </div>
            <h1 className="text-2xl font-bold" data-testid="text-course-detail-title">{course.title}</h1>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Descripción del Curso</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{course.description}</p>
              
              <div className="flex flex-wrap gap-6 mt-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Duración</p>
                    <p className="font-medium">{formatDuration(course.durationMinutes)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Lecciones</p>
                    <p className="font-medium">{course.totalLessons}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nivel</p>
                    <p className="font-medium">{levelLabels[course.level] || course.level}</p>
                  </div>
                </div>
              </div>

              {isEnrolled && (
                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Tu Progreso</span>
                    <span className="text-sm text-muted-foreground">
                      {course.enrollment?.lessonsCompleted || 0} / {course.totalLessons} lecciones
                    </span>
                  </div>
                  <Progress value={course.enrollment?.progressPercent || 0} className="h-3" />
                </div>
              )}
            </CardContent>
          </Card>

          {selectedLesson && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedLesson.title}</CardTitle>
                    <CardDescription>
                      {lessonTypeLabels[selectedLesson.type]} - {formatDuration(selectedLesson.durationMinutes)}
                    </CardDescription>
                  </div>
                  {selectedLesson.progress?.isCompleted ? (
                    <Badge variant="secondary">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Completada
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => markCompleteMutation.mutate(selectedLesson.id)}
                      disabled={markCompleteMutation.isPending}
                      data-testid="button-mark-complete"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Marcar como completada
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {selectedLesson.content ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: selectedLesson.content.replace(/\n/g, '<br/>') }} />
                  </div>
                ) : selectedLesson.videoUrl ? (
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Video className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-muted-foreground">Video: {selectedLesson.videoUrl}</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    <p>El contenido de esta lección estará disponible pronto</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Asistente de Aprendizaje
              </CardTitle>
              <CardDescription>
                Pregunta cualquier duda sobre el contenido del curso
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Escribe tu pregunta aquí..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  className="resize-none"
                  rows={2}
                  data-testid="input-ai-question"
                />
                <Button
                  size="icon"
                  onClick={() => {
                    if (aiQuestion.trim()) {
                      aiExplainMutation.mutate(aiQuestion);
                    }
                  }}
                  disabled={aiExplainMutation.isPending || !aiQuestion.trim()}
                  data-testid="button-ask-ai"
                >
                  {aiExplainMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
              
              {aiExplainMutation.data && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {(aiExplainMutation.data as any).explanation}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {!isEnrolled && (
            <Card>
              <CardContent className="pt-6">
                <Button 
                  className="w-full"
                  size="lg"
                  onClick={() => enrollMutation.mutate()}
                  disabled={enrollMutation.isPending}
                  data-testid="button-enroll-course"
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Inscribirse en el Curso
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Contenido del Curso</CardTitle>
              <CardDescription>
                {course.totalLessons} lecciones - {formatDuration(course.durationMinutes)}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                <div className="p-4 space-y-1">
                  {course.lessons.map((lesson, index) => {
                    const LessonIcon = lessonTypeIcons[lesson.type] || BookOpen;
                    const isCompleted = lesson.progress?.isCompleted;
                    const isActive = selectedLesson?.id === lesson.id;
                    const canAccess = isEnrolled || isAdmin;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => canAccess && setSelectedLesson(lesson)}
                        disabled={!canAccess}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                          isActive 
                            ? "bg-primary text-primary-foreground" 
                            : canAccess 
                              ? "hover:bg-muted" 
                              : "opacity-50 cursor-not-allowed"
                        }`}
                        data-testid={`button-lesson-${lesson.id}`}
                      >
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                          isCompleted 
                            ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                            : isActive
                              ? "bg-primary-foreground/20 text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                        }`}>
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : !canAccess ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <LessonIcon className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium text-sm truncate ${isActive ? "text-primary-foreground" : ""}`}>
                            {index + 1}. {lesson.title}
                          </p>
                          <p className={`text-xs ${isActive ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {lessonTypeLabels[lesson.type]} - {formatDuration(lesson.durationMinutes)}
                          </p>
                        </div>
                        <ChevronRight className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {isEnrolled && nextLesson && (
            <Card className="border-primary">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Continuar Aprendiendo</CardTitle>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full"
                  onClick={() => setSelectedLesson(nextLesson)}
                  data-testid="button-continue-learning"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {nextLesson.title}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
