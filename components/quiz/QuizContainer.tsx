"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { NameInput } from "./NameInput";
import { QuestionCard } from "./QuestionCard";
import { ProgressBar } from "./ProgressBar";
import { Path, QuizState } from "@/lib/types";
import {
  q1TeamSize,
  q2Bottleneck,
  pathATools,
  pathBTools,
  pathCTools,
  q4Urgency,
  q5Budget,
  TOTAL_STEPS
} from "@/lib/quiz-data";
import { encodeQuizData } from "@/lib/answer-encoding";
import commonContent from "@/content/common.json";

// Updated steps for the new flow
type QuizStep = "name" | "team_size" | "bottleneck" | "tools" | "urgency" | "budget" | "loading";

export function QuizContainer() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState<QuizStep>("name");
  const [pendingResultsId, setPendingResultsId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [state, setState] = useState<QuizState>({
    currentStep: 0,
    firstName: "",
    email: "",
    ref: "",
    selectedPath: null,
    answers: {},
  });

  // Read URL params on mount
  useEffect(() => {
    const email = searchParams.get("email") || "";
    const ref = searchParams.get("ref") || "";
    setState((prev) => ({ ...prev, email, ref }));
  }, [searchParams]);

  // Step 1: Name & Email
  const handleNameSubmit = (name: string, email: string) => {
    setState((prev) => ({ ...prev, firstName: name, email, currentStep: 1 }));
    setStep("team_size");
  };

  // Step 2: Team Size
  const handleTeamSize = (questionId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      teamSize: answer,
      answers: { ...prev.answers, [questionId]: answer },
      currentStep: 2
    }));
    setStep("bottleneck");
  };

  // Step 3: Bottleneck (Determines Path)
  const handleBottleneck = (questionId: string, answer: string) => {
    // Answer matches Path directly (A, B, C)
    const path = answer as Path;

    // Optional: Log intake similar to previous implementation
    if (state.email && state.firstName) {
      try {
        fetch("/api/intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: state.email, name: state.firstName, answer: path, step: "bottleneck" }),
        }).catch(() => { });
      } catch { }
    }

    setState((prev) => ({
      ...prev,
      selectedPath: path,
      answers: { ...prev.answers, [questionId]: answer },
      currentStep: 3
    }));
    setStep("tools");
  };

  // Step 4: Tools (Path Specific)
  const handleTools = (questionId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      tools: answer,
      answers: { ...prev.answers, [questionId]: answer },
      currentStep: 4
    }));
    setStep("urgency");
  };

  // Step 5: Urgency
  const handleUrgency = (questionId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      urgency: answer,
      answers: { ...prev.answers, [questionId]: answer },
      currentStep: 5
    }));
    setStep("budget");
  };

  // Step 6: Budget (Final)
  const handleBudget = (questionId: string, answer: string) => {
    const newAnswers = { ...state.answers, [questionId]: answer };

    setState((prev) => ({
      ...prev,
      budget: answer,
      answers: newAnswers,
      currentStep: TOTAL_STEPS
    }));

    // Trigger loading and results
    const id = encodeQuizData(
      state.firstName,
      state.selectedPath!, // Should be set by now
      newAnswers,
      state.email || undefined
    );
    setPendingResultsId(id);
    setStep("loading");
  };

  // Handle loading screen timeout
  useEffect(() => {
    if (step === "loading" && pendingResultsId) {
      const timer = setTimeout(() => {
        router.push(`/results?id=${pendingResultsId}`);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [step, pendingResultsId, router]);

  // Helper to get the correct tool question based on path
  const getToolQuestion = () => {
    switch (state.selectedPath) {
      case "A": return pathATools;
      case "B": return pathBTools;
      case "C": return pathCTools;
      default: return pathATools;
    }
  };

  // Calculate progress
  // Name (0/6) -> Team (1/6) -> Bottleneck (2/6) -> Tools (3/6) -> Urgency (4/6) -> Budget (5/6) -> Done
  const progress = { current: state.currentStep, total: TOTAL_STEPS };

  // Helper for rendering
  const renderQuestion = () => {
    switch (step) {
      case "team_size":
        return <QuestionCard
          question={q1TeamSize}
          questionNumber={1}
          totalQuestions={5}
          onAnswer={handleTeamSize}
        />;
      case "bottleneck":
        return <QuestionCard
          question={q2Bottleneck}
          questionNumber={2}
          totalQuestions={5}
          onAnswer={handleBottleneck}
        />;
      case "tools":
        return <QuestionCard
          question={getToolQuestion()}
          questionNumber={3}
          totalQuestions={5}
          onAnswer={handleTools}
        />;
      case "urgency":
        return <QuestionCard
          question={q4Urgency}
          questionNumber={4}
          totalQuestions={5}
          onAnswer={handleUrgency}
        />;
      case "budget":
        return <QuestionCard
          question={q5Budget}
          questionNumber={5}
          totalQuestions={5}
          onAnswer={handleBudget}
        />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 md:p-8">
      <div className="w-full max-w-xl space-y-6 md:space-y-8">
        {/* Progress Bar - show after name input, hide during loading */}
        {step !== "name" && step !== "loading" && (
          <div className="animate-fade-in">
            <ProgressBar current={progress.current} total={progress.total} />
          </div>
        )}

        {/* Quiz Steps with animations */}
        <div key={step} className="animate-fade-in-up">
          {step === "name" && (
            <NameInput
              initialEmail={state.email}
              onSubmit={handleNameSubmit}
            />
          )}

          {renderQuestion()}

          {step === "loading" && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                loop
                className="w-48 h-48 md:w-64 md:h-64"
              >
                <source src="/thinking.mp4" type="video/mp4" />
              </video>
              <p className="text-lg font-medium text-gray-700 animate-pulse">
                {commonContent.loading.analyzingAnswers}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

