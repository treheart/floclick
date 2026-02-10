export type Path = "A" | "B" | "C"; // A: Operations, B: Revenue, C: Retention

export interface QuizOption {
  label: string;
  value: string;
}

export interface QuizQuestion {
  id: string;
  path: Path | "global";
  question: string;
  options: QuizOption[];
}

export interface PathResult {
  path: Path;
  image: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  insights: string[];
}

export interface QuizState {
  currentStep: number;
  firstName: string;
  email: string;
  ref: string;
  selectedPath: Path | null;
  teamSize?: string; // New Step 1
  bottleneck?: Path; // New Step 2 (Determines Path)
  tools?: string;    // New Step 3
  urgency?: string;  // New Step 4
  budget?: string;   // New Step 5
  answers: Record<string, string>;
}

export interface SubscribeRequest {
  email: string;
  firstName: string;
  path: Path;
  result: string;
  answers: Record<string, string>;
}
