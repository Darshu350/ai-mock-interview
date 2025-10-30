"use client"

import { Card } from "@/components/ui/card"

interface AnswerFeedbackProps {
  score: number
  feedback: string
  keyPoints: string[]
  missingPoints: string[]
  communicationScore: number
  technicalScore: number
  confidenceScore: number
}

export function AnswerFeedback({
  score,
  feedback,
  keyPoints,
  missingPoints,
  communicationScore,
  technicalScore,
  confidenceScore,
}: AnswerFeedbackProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <Card className="p-4 bg-card">
        <div className="flex items-center justify-between">
          <span className="text-foreground font-semibold">Answer Score</span>
          <span className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}%</span>
        </div>
      </Card>

      {/* Feedback */}
      <Card className="p-4 bg-card">
        <h4 className="text-foreground font-semibold mb-2">Feedback</h4>
        <p className="text-foreground text-sm">{feedback}</p>
      </Card>

      {/* Skill Breakdown */}
      <Card className="p-4 bg-card">
        <h4 className="text-foreground font-semibold mb-3">Skill Breakdown</h4>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-foreground">Communication</span>
              <span className="text-foreground font-semibold">{communicationScore}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${communicationScore}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-foreground">Technical Knowledge</span>
              <span className="text-foreground font-semibold">{technicalScore}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${technicalScore}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-foreground">Confidence</span>
              <span className="text-foreground font-semibold">{confidenceScore}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${confidenceScore}%` }} />
            </div>
          </div>
        </div>
      </Card>

      {/* Key Points */}
      {keyPoints.length > 0 && (
        <Card className="p-4 bg-card">
          <h4 className="text-foreground font-semibold mb-2">What You Did Well</h4>
          <ul className="space-y-1">
            {keyPoints.map((point, idx) => (
              <li key={idx} className="text-foreground text-sm flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                {point}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Missing Points */}
      {missingPoints.length > 0 && (
        <Card className="p-4 bg-card">
          <h4 className="text-foreground font-semibold mb-2">Areas to Improve</h4>
          <ul className="space-y-1">
            {missingPoints.map((point, idx) => (
              <li key={idx} className="text-foreground text-sm flex items-start">
                <span className="text-yellow-600 mr-2">•</span>
                {point}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
