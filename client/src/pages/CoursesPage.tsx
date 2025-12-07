import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BookOpen, Clock, GraduationCap, Play, CheckCircle2, 
  ArrowLeft, Plus, FileText, Video, ClipboardCheck, Pencil
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

interface CourseWithEnrollment {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  thumbnailUrl?: string;
  durationMinutes: number;
  totalLessons: number;
  isPublished: boolean;
  isMandatory: boolean;
  enrollment?: {
    id: string;
    progressPercent: number;
    lessonsCompleted: number;
    completedAt?: string;
  } | null;
}

const categoryLabels: Record<string, string> = {
  auditoria_interna: "Auditoría Interna",
  normativa_rep: "Normativa REP",
  sostenibilidad: "Sostenibilidad",
  gestion_residuos: "Gestión de Residuos",
  certificaciones: "Certificaciones",
  seguridad_laboral: "Seguridad Laboral"
};

const levelLabels: Record<string, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado"
};

const levelColors: Record<string, string> = {
  basico: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  intermedio: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  avanzado: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
};

export default function CoursesPage() {
  const { goBack } = useBackNavigation();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const { data: courses = [], isLoading } = useQuery<CourseWithEnrollment[]>({
    queryKey: ["/api/courses"],
  });

  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return apiRequest("POST", `/api/courses/${courseId}/enroll`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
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

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "auditoria_interna": return ClipboardCheck;
      case "normativa_rep": return FileText;
      case "video": return Video;
      default: return BookOpen;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-24" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button onClick={() => goBack()} variant="ghost" size="sm" data-testid="button-back-courses">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-courses-title">Capacitación</h1>
            <p className="text-muted-foreground">
              Cursos de formación para auditores internos
            </p>
          </div>
        </div>
        {isAdmin && (
          <Button onClick={() => navigate("/courses/new")} data-testid="button-create-course">
            <Plus className="w-4 h-4 mr-2" />
            Crear Curso
          </Button>
        )}
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GraduationCap className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No hay cursos disponibles</h3>
            <p className="text-muted-foreground">
              {isAdmin 
                ? "Crea tu primer curso de capacitación para los auditores internos"
                : "Pronto habrá cursos disponibles para tu formación"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const CategoryIcon = getCategoryIcon(course.category);
            const isEnrolled = !!course.enrollment;
            const isCompleted = course.enrollment?.progressPercent === 100;

            return (
              <Card 
                key={course.id} 
                className="flex flex-col hover-elevate cursor-pointer"
                onClick={() => navigate(`/courses/${course.id}`)}
                data-testid={`card-course-${course.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                      <CategoryIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {!course.isPublished && (
                        <Badge variant="outline" className="text-xs">Borrador</Badge>
                      )}
                      {course.isMandatory && (
                        <Badge variant="destructive" className="text-xs">Obligatorio</Badge>
                      )}
                      <Badge className={`text-xs ${levelColors[course.level]}`}>
                        {levelLabels[course.level] || course.level}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="text-lg line-clamp-2 mt-2" data-testid={`text-course-title-${course.id}`}>
                    {course.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="flex-1 pb-3">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDuration(course.durationMinutes)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span>{course.totalLessons} lecciones</span>
                    </div>
                  </div>
                  
                  <Badge variant="secondary" className="mt-3 text-xs">
                    {categoryLabels[course.category] || course.category}
                  </Badge>

                  {isEnrolled && (
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progreso</span>
                        <span className="font-medium">
                          {course.enrollment?.lessonsCompleted || 0}/{course.totalLessons}
                        </span>
                      </div>
                      <Progress value={course.enrollment?.progressPercent || 0} className="h-2" />
                    </div>
                  )}
                </CardContent>

                <CardFooter className="pt-0">
                  {isCompleted ? (
                    <Button variant="secondary" className="w-full" disabled>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Completado
                    </Button>
                  ) : isEnrolled ? (
                    <Button 
                      variant="default" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/courses/${course.id}`);
                      }}
                      data-testid={`button-continue-${course.id}`}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Continuar
                    </Button>
                  ) : (
                    <Button 
                      variant="default" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        enrollMutation.mutate(course.id);
                      }}
                      disabled={enrollMutation.isPending}
                      data-testid={`button-enroll-${course.id}`}
                    >
                      <GraduationCap className="w-4 h-4 mr-2" />
                      Inscribirse
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
