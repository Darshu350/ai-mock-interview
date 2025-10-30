"use client"

import { useState } from "react"
import { InterviewSetup } from "@/components/interview-setup"
import { InterviewSession } from "@/components/interview-session"
import { ProgressDashboard } from "@/components/progress-dashboard"

type AppState = "setup" | "interview" | "dashboard"

export default function Home() {
  const [appState, setAppState] = useState<AppState>("setup")
  const [interviewSettings, setInterviewSettings] = useState<any>(null)
  const [sessionId, setSessionId] = useState<string>("")

  const handleStartInterview = (settings: any) => {
    setInterviewSettings(settings)
    setSessionId(Date.now().toString())
    setAppState("interview")
  }

  const handleFinishInterview = () => {
    setAppState("dashboard")
  }

  const handleReturnHome = () => {
    setAppState("setup")
    setInterviewSettings(null)
    setSessionId("")
  }

  return (
    <main className="min-h-screen bg-background transition-colors duration-300">
      {appState === "setup" && <InterviewSetup onStartInterview={handleStartInterview} />}
      {appState === "interview" && interviewSettings && (
        <InterviewSession settings={interviewSettings} sessionId={sessionId} onFinish={handleFinishInterview} />
      )}
      {appState === "dashboard" && <ProgressDashboard sessionId={sessionId} onReturnHome={handleReturnHome} />}
    </main>
  )
}
