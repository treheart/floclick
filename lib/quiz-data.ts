import { Path, PathResult, QuizQuestion } from "./types";
import quizContent from "@/content/quiz.json";
import resultsContent from "@/content/results.json";

// Helper to convert JSON question format to QuizQuestion format
function createQuestion(id: string, path: Path | "global", questionData: { question: string; options: { label: string; value: string }[] }): QuizQuestion {
  return {
    id,
    path,
    question: questionData.question,
    options: questionData.options,
  };
}

// Q1: Team Size (Global)
export const q1TeamSize: QuizQuestion = createQuestion("q1_teamSize", "global", quizContent.q1_teamSize);

// Q2: Bottleneck (Global - Determines Path)
export const q2Bottleneck: QuizQuestion = createQuestion("q2_bottleneck", "global", quizContent.q2_bottleneck);

// Q3: Tools (Path Specific)
export const pathATools: QuizQuestion = createQuestion("q3_tools", "A", quizContent.pathA.q3_tools);
export const pathBTools: QuizQuestion = createQuestion("q3_tools", "B", quizContent.pathB.q3_tools);
export const pathCTools: QuizQuestion = createQuestion("q3_tools", "C", quizContent.pathC.q3_tools);

// Q4: Urgency (Global)
export const q4Urgency: QuizQuestion = createQuestion("q4_urgency", "global", quizContent.q4_urgency);

// Q5: Budget (Global)
export const q5Budget: QuizQuestion = createQuestion("q5_budget", "global", quizContent.q5_budget);


export const pathResults: Record<Path, PathResult> = {
  A: {
    path: "A",
    title: resultsContent.pathResults.A.title,
    image: resultsContent.pathResults.A.image,
    subtitle: resultsContent.pathResults.A.subtitle,
    description: resultsContent.pathResults.A.description,
    tags: resultsContent.pathResults.A.tags,
    insights: resultsContent.pathResults.A.insights,
  },
  B: {
    path: "B",
    title: resultsContent.pathResults.B.title,
    image: resultsContent.pathResults.B.image,
    subtitle: resultsContent.pathResults.B.subtitle,
    description: resultsContent.pathResults.B.description,
    tags: resultsContent.pathResults.B.tags,
    insights: resultsContent.pathResults.B.insights,
  },
  C: {
    path: "C",
    title: resultsContent.pathResults.C.title,
    image: resultsContent.pathResults.C.image,
    subtitle: resultsContent.pathResults.C.subtitle,
    description: resultsContent.pathResults.C.description,
    tags: resultsContent.pathResults.C.tags,
    insights: resultsContent.pathResults.C.insights,
  },
};

export function getQuestionsForPath(path: Path): QuizQuestion[] {
  const tools = (path === "A") ? pathATools : (path === "B") ? pathBTools : pathCTools;
  return [q1TeamSize, q2Bottleneck, tools, q4Urgency, q5Budget];
}


// In the new flow, we don't have a static list of "path questions" anymore
// We build the flow dynamically in the component.
// Name -> Team Size -> Bottleneck -> (Path Tools) -> Urgency -> Budget
export const TOTAL_STEPS = 6; // Name + 5 Questions

export { quizContent, resultsContent };
