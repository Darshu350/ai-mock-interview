"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

interface InterviewSetupProps {
  onStartInterview: (settings: any) => void
}

const JOB_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Product Manager",
  "UX Designer",
  "DevOps Engineer",
  "QA Engineer",
  "Machine Learning Engineer",
]

const INDUSTRIES = [
  "Technology",
  "Finance",
  "Healthcare",
  "E-commerce",
  "Startup",
  "Enterprise",
  "Consulting",
  "Education",
]

export function InterviewSetup({ onStartInterview }: InterviewSetupProps) {
  const [jobRole, setJobRole] = useState("Software Engineer")
  const [customRole, setCustomRole] = useState("")
  const [difficulty, setDifficulty] = useState("intermediate")
  const [duration, setDuration] = useState("30")
  const [questionType, setQuestionType] = useState("mixed")
  const [industry, setIndustry] = useState("Technology")
  const [focusAreas, setFocusAreas] = useState<string[]>(["problem-solving"])
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleFocusAreaToggle = (area: string) => {
    setFocusAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]))
  }

  const handleStart = () => {
    const finalRole = customRole || jobRole
    onStartInterview({
      jobRole: finalRole,
      difficulty,
      duration: Number.parseInt(duration),
      questionType,
      industry,
      focusAreas,
    })
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-background">
      <Card className="w-full max-w-2xl p-12 shadow-lg border border-border/50">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-3 text-foreground">Mock Interview</h1>
          <p className="text-lg text-muted-foreground">Practice your interview skills with AI-powered feedback</p>
        </div>

        <div className="space-y-8">
          {/* Job Role */}
          <div className="space-y-3">
            <Label htmlFor="job-role" className="text-foreground font-semibold text-base">
              Job Role
            </Label>
            <select
              id="job-role"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
            >
              {JOB_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
              <option value="custom">Custom Role</option>
            </select>
            {jobRole === "custom" && (
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Enter custom job role"
                className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
              />
            )}
          </div>

          {/* Industry */}
          <div className="space-y-3">
            <Label htmlFor="industry" className="text-foreground font-semibold text-base">
              Industry
            </Label>
            <select
              id="industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Level */}
          <div className="space-y-3">
            <Label className="text-foreground font-semibold text-base">Difficulty Level</Label>
            <div className="flex gap-3">
              {["beginner", "intermediate", "advanced"].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                    difficulty === level
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted text-foreground hover:bg-muted/80 border border-border/50"
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Question Type */}
          <div className="space-y-3">
            <Label className="text-foreground font-semibold text-base">Question Type</Label>
            <div className="flex gap-3">
              {["technical", "behavioral", "mixed"].map((type) => (
                <button
                  key={type}
                  onClick={() => setQuestionType(type)}
                  className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                    questionType === type
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted text-foreground hover:bg-muted/80 border border-border/50"
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-3">
            <Label htmlFor="duration" className="text-foreground font-semibold text-base">
              Duration (minutes)
            </Label>
            <select
              id="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </div>

          {/* Advanced Settings */}
          <div className="space-y-3 pt-4 border-t border-border/50">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-primary hover:text-primary/80 font-semibold transition-colors duration-200"
            >
              {showAdvanced ? "Hide" : "Show"} Advanced Settings
            </button>

            {showAdvanced && (
              <div className="mt-4 p-6 bg-muted/30 rounded-lg space-y-4 border border-border/50">
                <div>
                  <Label className="text-foreground font-semibold">Focus Areas</Label>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {["problem-solving", "communication", "technical-depth", "system-design"].map((area) => (
                      <button
                        key={area}
                        onClick={() => handleFocusAreaToggle(area)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                          focusAreas.includes(area)
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-background text-foreground border border-border hover:bg-muted/50"
                        }`}
                      >
                        {area
                          .split("-")
                          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(" ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button
            onClick={handleStart}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-3 rounded-lg font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Start Interview
          </Button>
        </div>
      </Card>
    </div>
  )
}
