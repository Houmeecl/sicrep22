import OpenAI from "openai";
import { logger } from "../logger";

const log = logger.service('course-ai');

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

interface CourseOutline {
  title: string;
  description: string;
  lessons: {
    title: string;
    description: string;
    durationMinutes: number;
    type: 'video' | 'documento' | 'quiz' | 'tarea';
  }[];
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

class CourseAIService {
  async generateCourseOutline(
    topic: string,
    category: string,
    level: string,
    targetAudience: string = "auditores internos"
  ): Promise<CourseOutline> {
    try {
      log.info("Generando outline de curso", { topic, category, level });

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Eres un experto en diseño instruccional para capacitación corporativa en Chile. 
Creas cursos profesionales enfocados en normativa REP (Ley 20.920), sostenibilidad, y auditoría interna.
Responde siempre en español chileno profesional.
Genera contenido estructurado en formato JSON.`
          },
          {
            role: "user",
            content: `Crea un outline detallado para un curso de capacitación sobre: "${topic}"

Categoría: ${category}
Nivel: ${level}
Audiencia: ${targetAudience}

Genera un JSON con esta estructura:
{
  "title": "Título del curso",
  "description": "Descripción detallada del curso (2-3 párrafos)",
  "lessons": [
    {
      "title": "Título de la lección",
      "description": "Descripción breve de la lección",
      "durationMinutes": 15,
      "type": "video" | "documento" | "quiz" | "tarea"
    }
  ]
}

El curso debe tener entre 5 y 10 lecciones, incluyendo al menos:
- 2-3 lecciones de video (contenido principal)
- 1-2 documentos (material de apoyo)
- 1 quiz (evaluación)
- 1 tarea práctica (aplicación)`
          }
        ],
        max_completion_tokens: 2000
      });

      const content = response.choices[0]?.message?.content || "{}";
      const outline = JSON.parse(content) as CourseOutline;
      
      log.info("Outline generado exitosamente", { lessonsCount: outline.lessons?.length });
      return outline;
    } catch (error) {
      log.error("Error generando outline", error);
      throw error;
    }
  }

  async generateLessonContent(
    courseTitle: string,
    lessonTitle: string,
    lessonType: string
  ): Promise<string> {
    try {
      log.info("Generando contenido de lección", { courseTitle, lessonTitle, lessonType });

      const typePrompts: Record<string, string> = {
        video: "un guión detallado para un video educativo de 10-15 minutos",
        documento: "un documento técnico completo con secciones y ejemplos prácticos",
        quiz: "un cuestionario con 10 preguntas de opción múltiple con explicaciones",
        tarea: "instrucciones detalladas para una tarea práctica con rúbrica de evaluación"
      };

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `Eres un experto en capacitación corporativa chilena especializado en normativa REP y sostenibilidad.
Generas contenido educativo profesional, claro y aplicable al contexto empresarial chileno.
Usa ejemplos relevantes de la industria minera y proveedores locales.`
          },
          {
            role: "user",
            content: `Genera ${typePrompts[lessonType] || "contenido educativo"} para:

Curso: ${courseTitle}
Lección: ${lessonTitle}

El contenido debe ser:
- Profesional y técnicamente preciso
- Aplicable al contexto chileno (Ley 20.920, REP)
- Con ejemplos prácticos de la industria minera
- Estructurado con títulos y subtítulos claros
- Extensión aproximada: 1500-2000 palabras`
          }
        ],
        max_completion_tokens: 4000
      });

      const content = response.choices[0]?.message?.content || "";
      log.info("Contenido generado exitosamente", { length: content.length });
      return content;
    } catch (error) {
      log.error("Error generando contenido", error);
      throw error;
    }
  }

  async generateQuiz(
    courseTitle: string,
    lessonTitle: string,
    numberOfQuestions: number = 5
  ): Promise<QuizQuestion[]> {
    try {
      log.info("Generando quiz", { courseTitle, lessonTitle, numberOfQuestions });

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Eres un experto en evaluación educativa para cursos de auditoría y normativa REP en Chile.
Creas preguntas de evaluación que miden comprensión y aplicación práctica.
Responde en formato JSON.`
          },
          {
            role: "user",
            content: `Genera ${numberOfQuestions} preguntas de evaluación para:

Curso: ${courseTitle}
Tema: ${lessonTitle}

Formato JSON:
{
  "questions": [
    {
      "question": "Texto de la pregunta",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correctAnswer": 0,
      "explanation": "Explicación de por qué es la respuesta correcta"
    }
  ]
}

Las preguntas deben:
- Evaluar comprensión conceptual y aplicación práctica
- Tener 4 opciones de respuesta
- Incluir explicación educativa de la respuesta correcta`
          }
        ],
        max_completion_tokens: 2000
      });

      const content = response.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(content);
      
      log.info("Quiz generado exitosamente", { questionsCount: parsed.questions?.length });
      return parsed.questions || [];
    } catch (error) {
      log.error("Error generando quiz", error);
      throw error;
    }
  }

  async explainConcept(
    concept: string,
    context: string
  ): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `Eres un tutor experto en normativa REP y sostenibilidad empresarial en Chile.
Explicas conceptos de forma clara, con ejemplos prácticos del contexto minero chileno.`
          },
          {
            role: "user",
            content: `Explica el siguiente concepto de forma clara y práctica:

Concepto: ${concept}
Contexto: ${context}

Incluye:
- Definición clara
- Importancia práctica
- Ejemplo aplicado a la industria minera chilena
- Cómo se relaciona con la normativa REP`
          }
        ],
        max_completion_tokens: 1000
      });

      return response.choices[0]?.message?.content || "";
    } catch (error) {
      log.error("Error explicando concepto", error);
      throw error;
    }
  }
}

export const courseAIService = new CourseAIService();
