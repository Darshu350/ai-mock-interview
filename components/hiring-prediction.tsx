"use client"

import { Card } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface HiringPredictionProps {
  prediction: any
}

export function HiringPrediction({ prediction }: HiringPredictionProps) {
  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case "STRONG HIRE":
        return "text-green-600 bg-green-50"
      case "HIRE":
        return "text-green-600 bg-green-50"
      case "MAYBE":
        return "text-yellow-600 bg-yellow-50"
      case "PASS":
        return "text-red-600 bg-red-50"
      default:
        return "text-foreground"
    }
  }

  const scoreData = [
    { name: "Confidence", value: prediction?.confidenceLevel || 0 },
    { name: "Marketability", value: prediction?.marketability || 0 },
    { name: "Readiness", value: prediction?.readinessScore || 0 },
  ]

  return (
    <div className="space-y-6">
      {/* Hiring Decision */}
      <Card className={`p-6 bg-card ${getDecisionColor(prediction?.hiringDecision)}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground mb-2">Hiring Decision</p>
            <p className="text-3xl font-bold">{prediction?.hiringDecision || "PENDING"}</p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground mb-2">Confidence Level</p>
            <p className="text-3xl font-bold">{prediction?.confidenceLevel || 0}%</p>
          </div>
        </div>
      </Card>

      {/* Key Metrics */}
      <Card className="p-6 bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4">Performance Metrics</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={scoreData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: `1px solid var(--border)`,
                color: "var(--foreground)",
              }}
            />
            <Bar dataKey="value" fill="var(--primary)" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Competitive Advantages */}
      <Card className="p-6 bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4">Competitive Advantages</h3>
        <ul className="space-y-2">
          {prediction?.competitiveAdvantage?.map((advantage: string, idx: number) => (
            <li key={idx} className="text-foreground flex items-start">
              <span className="text-green-600 mr-3 font-bold">★</span>
              {advantage}
            </li>
          ))}
        </ul>
      </Card>

      {/* Risk Factors */}
      {prediction?.riskFactors?.length > 0 && (
        <Card className="p-6 bg-card">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk Factors</h3>
          <ul className="space-y-2">
            {prediction?.riskFactors?.map((risk: string, idx: number) => (
              <li key={idx} className="text-foreground flex items-start">
                <span className="text-yellow-600 mr-3 font-bold">⚠</span>
                {risk}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Recommended Roles */}
      <Card className="p-6 bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recommended Roles</h3>
        <div className="flex flex-wrap gap-2">
          {prediction?.recommendedRoles?.map((role: string, idx: number) => (
            <span key={idx} className="px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm font-semibold">
              {role}
            </span>
          ))}
        </div>
      </Card>

      {/* Salary Range */}
      <Card className="p-6 bg-card">
        <p className="text-muted-foreground mb-2">Estimated Salary Range</p>
        <p className="text-2xl font-bold text-primary">{prediction?.salaryRange || "Pending"}</p>
      </Card>

      {/* Development Plan */}
      <Card className="p-6 bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4">Development Plan</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-foreground mb-2">Short-term (1-3 months)</h4>
            <ul className="space-y-1">
              {prediction?.developmentPlan?.shortTerm?.map((action: string, idx: number) => (
                <li key={idx} className="text-foreground text-sm flex items-start">
                  <span className="text-primary mr-2">→</span>
                  {action}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-2">Long-term (3-12 months)</h4>
            <ul className="space-y-1">
              {prediction?.developmentPlan?.longTerm?.map((action: string, idx: number) => (
                <li key={idx} className="text-foreground text-sm flex items-start">
                  <span className="text-primary mr-2">→</span>
                  {action}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Interviewer Notes */}
      <Card className="p-6 bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4">Interviewer Notes</h3>
        <p className="text-foreground whitespace-pre-wrap">{prediction?.interviewerNotes || "No notes available."}</p>
      </Card>
    </div>
  )
}
