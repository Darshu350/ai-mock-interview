"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { HiringPrediction } from "@/components/hiring-prediction"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ProgressDashboardProps {
  sessionId: string
  onReturnHome: () => void
}

export function ProgressDashboard({ sessionId, onReturnHome }: ProgressDashboardProps) {
  const [report, setReport] = useState<any>(null)
  const [prediction, setPrediction] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [performanceHistory, setPerformanceHistory] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<"report" | "prediction">("report")

  useEffect(() => {
    fetchReport()
    loadPerformanceHistory()
  }, [sessionId])

  const fetchReport = async () => {
    try {
      const response = await fetch("/api/interview/session-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, messages: [] }),
      })

      const data = await response.json()
      setReport(data)

      // Fetch hiring prediction
      const predictionResponse = await fetch("/api/interview/hiring-prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionData: data,
          settings: {
            jobRole: "Software Engineer",
            industry: "Technology",
            difficulty: "intermediate",
          },
        }),
      })

      const predictionData = await predictionResponse.json()
      setPrediction(predictionData)
    } catch (error) {
      console.error("Failed to fetch report:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadPerformanceHistory = () => {
    const history = [
      { date: "Day 1", score: 65 },
      { date: "Day 2", score: 70 },
      { date: "Day 3", score: 72 },
      { date: "Day 4", score: 75 },
      { date: "Day 5", score: 78 },
      { date: "Today", score: report?.averageScore || 80 },
    ]
    setPerformanceHistory(history)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground text-lg">Loading your feedback...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-3">Interview Performance Report</h1>
          <p className="text-muted-foreground">Session ID: {sessionId}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Overall Score", value: `${report?.averageScore || 0}%`, color: "text-primary" },
            { label: "Questions Answered", value: report?.totalQuestions || 0, color: "text-primary" },
            { label: "Performance Trend", value: "↑ Improving", color: "text-accent" },
            { label: "Recommendation", value: report?.recommendation || "Good", color: "text-foreground" },
          ].map((metric, idx) => (
            <Card
              key={idx}
              className="p-6 bg-card border border-border/50 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <p className="text-muted-foreground text-sm mb-3 font-medium">{metric.label}</p>
              <p className={`text-3xl font-bold ${metric.color}`}>{metric.value}</p>
            </Card>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-3 mb-8 border-b border-border/50">
          {["report", "prediction"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as "report" | "prediction")}
              className={`px-6 py-3 font-semibold transition-all duration-200 border-b-2 ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "report" ? "Performance Report" : "Hiring Prediction"}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === "report" && (
          <>
            {/* Performance Chart */}
            <Card className="p-8 bg-card border border-border/50 shadow-sm mb-8">
              <h2 className="text-2xl font-semibold text-foreground mb-6">Performance Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: `1px solid var(--border)`,
                      color: "var(--foreground)",
                      borderRadius: "0.75rem",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="var(--primary)"
                    strokeWidth={3}
                    dot={{ fill: "var(--primary)", r: 5 }}
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Strengths and Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="p-8 bg-card border border-border/50 shadow-sm">
                <h3 className="text-xl font-semibold text-foreground mb-6">Strengths</h3>
                <ul className="space-y-3">
                  {report?.strengths?.map((strength: string, idx: number) => (
                    <li key={idx} className="text-foreground flex items-start gap-3">
                      <span className="text-accent font-bold text-lg flex-shrink-0">✓</span>
                      <span className="leading-relaxed">{strength}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-8 bg-card border border-border/50 shadow-sm">
                <h3 className="text-xl font-semibold text-foreground mb-6">Areas for Improvement</h3>
                <ul className="space-y-3">
                  {report?.improvements?.map((improvement: string, idx: number) => (
                    <li key={idx} className="text-foreground flex items-start gap-3">
                      <span className="text-yellow-600 font-bold text-lg flex-shrink-0">•</span>
                      <span className="leading-relaxed">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Next Steps */}
            <Card className="p-8 bg-card border border-border/50 shadow-sm mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Recommended Next Steps</h3>
              <ol className="space-y-3">
                {report?.nextSteps?.map((step: string, idx: number) => (
                  <li key={idx} className="text-foreground flex items-start gap-3">
                    <span className="text-primary font-bold text-lg flex-shrink-0">{idx + 1}.</span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </>
        )}

        {activeTab === "prediction" && prediction && <HiringPrediction prediction={prediction} />}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={onReturnHome}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Try Another Interview
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-muted py-3 rounded-lg font-semibold bg-transparent transition-all duration-200"
          >
            Download Report
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-muted py-3 rounded-lg font-semibold bg-transparent transition-all duration-200"
          >
            Share Results
          </Button>
        </div>
      </div>
    </div>
  )
}
