"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { AnswerFeedback } from "@/components/answer-feedback";

interface InterviewSessionProps {
  settings: any;
  sessionId: string;
  onFinish: () => void;
}

interface Message {
  id: string;
  role: "assistant" | "user";
  content: string;
  timestamp: number;
  feedback?: any;
}

export function InterviewSession({
  settings,
  sessionId,
  onFinish,
}: InterviewSessionProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(settings.duration * 60);
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize interview
  useEffect(() => {
    if (!sessionStarted) {
      initializeInterview();
      setSessionStarted(true);
    }
  }, [sessionStarted]);

  // Timer
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleFinishInterview();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const initializeInterview = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          settings,
        }),
      });

      const data = await response.json();

      // Handle both single question and multiple questions
      const initialQuestions = data.initialQuestions || [data.initialQuestion];

      // Set the first question as the initial message
      setMessages([
        {
          id: "1",
          role: "assistant",
          content: initialQuestions[0],
          timestamp: Date.now(),
        },
      ]);

      // Store remaining questions in localStorage for later use
      if (initialQuestions.length > 1) {
        const remainingQuestions = initialQuestions.slice(1);
        localStorage.setItem(
          `interview_${sessionId}_questions`,
          JSON.stringify(remainingQuestions)
        );
      }
    } catch (error) {
      console.error("Failed to initialize interview:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getNextQuestion = (): string | null => {
    const storedQuestions = localStorage.getItem(
      `interview_${sessionId}_questions`
    );
    if (!storedQuestions) return null;

    const questions = JSON.parse(storedQuestions);
    if (questions.length === 0) return null;

    // Get the first question and update storage
    const nextQuestion = questions[0];
    const remainingQuestions = questions.slice(1);

    if (remainingQuestions.length > 0) {
      localStorage.setItem(
        `interview_${sessionId}_questions`,
        JSON.stringify(remainingQuestions)
      );
    } else {
      localStorage.removeItem(`interview_${sessionId}_questions`);
    }

    return nextQuestion;
  };

  const handleSubmitAnswer = async () => {
    if (!userInput.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userInput,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setUserInput("");
    setIsLoading(true);

    try {
      const feedbackResponse = await fetch("/api/interview/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAnswer: userInput,
          question: messages[messages.length - 1]?.content || "",
          settings,
        }),
      });

      const feedback = await feedbackResponse.json();
      setCurrentFeedback(feedback);
      setShowFeedback(true);

      // Check if we have a pre-generated question
      const preGeneratedQuestion = getNextQuestion();

      if (preGeneratedQuestion) {
        // Use pre-generated question
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: preGeneratedQuestion,
            timestamp: Date.now(),
          },
        ]);
      } else {
        // Generate next question dynamically
        const response = await fetch("/api/interview/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            userAnswer: userInput,
            settings,
            messageHistory: messages,
          }),
        });

        const data = await response.json();
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.nextQuestion || data.feedback,
            timestamp: Date.now(),
            feedback,
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to get next question:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinishInterview = () => {
    // Clean up localStorage
    localStorage.removeItem(`interview_${sessionId}_questions`);
    onFinish();
  };

  return (
    <div className="min-h-screen bg-background p-6 transition-colors duration-300">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chat Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-start gap-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {settings.jobRole} Interview
              </h1>
              <p className="text-muted-foreground">
                {settings.difficulty.charAt(0).toUpperCase() +
                  settings.difficulty.slice(1)}{" "}
                • {settings.questionType}
              </p>
            </div>
            <div className="text-right bg-muted/50 p-4 rounded-lg border border-border/50">
              <div className="text-3xl font-bold text-primary">
                {formatTime(timeRemaining)}
              </div>
              <p className="text-muted-foreground text-sm mt-1">
                Time remaining
              </p>
            </div>
          </div>

          {/* Chat Area */}
          <Card className="h-96 overflow-y-auto p-6 bg-card border border-border/50 shadow-sm">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className="animate-in fade-in duration-300"
                >
                  <div
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg transition-all duration-200 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted text-foreground border border-border/50"
                      }`}
                    >
                      <p className="text-sm leading-relaxed">
                        {message.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start animate-in fade-in duration-300">
                  <div className="bg-muted text-foreground px-4 py-3 rounded-lg border border-border/50">
                    <Spinner className="w-4 h-4" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </Card>

          {/* Input Area */}
          <div className="flex gap-3">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !isLoading) {
                  handleSubmitAnswer();
                }
              }}
              placeholder="Type your answer..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200 disabled:opacity-50"
            />
            <Button
              onClick={handleSubmitAnswer}
              disabled={isLoading || !userInput.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Submit
            </Button>
            <Button
              onClick={handleFinishInterview}
              variant="outline"
              className="border-border text-foreground hover:bg-muted bg-transparent transition-all duration-200"
            >
              Finish
            </Button>
          </div>
        </div>

        {/* Feedback Sidebar */}
        {showFeedback && currentFeedback && (
          <div className="lg:col-span-1 animate-in fade-in slide-in-from-right duration-300">
            <Card className="p-6 bg-card sticky top-6 border border-border/50 shadow-sm">
              <h3 className="text-foreground font-semibold mb-4 text-lg">
                Last Answer Feedback
              </h3>
              <AnswerFeedback {...currentFeedback} />
            </Card>
          </div>
        )}
      </div>
    </div>
  );

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }
}
