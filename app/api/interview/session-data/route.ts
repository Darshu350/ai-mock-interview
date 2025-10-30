import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

export async function POST(req: Request) {
  const { sessionId, messages } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  // Calculate aggregate statistics from messages
  const userAnswers = messages.filter((m: any) => m.role === "user")
  const scores = userAnswers.map((answer: any) => answer.feedback?.score || 0).filter((score: number) => score > 0)

  const averageScore =
    scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b) / scores.length) : 0

  const prompt = `Based on the following interview session data, generate a comprehensive performance report.

Session ID: ${sessionId}
Number of Questions: ${userAnswers.length}
Average Score: ${averageScore}%

Generate a JSON report with:
{
  "sessionId": "${sessionId}",
  "totalQuestions": ${userAnswers.length},
  "averageScore": ${averageScore},
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "improvements": ["<improvement1>", "<improvement2>", "<improvement3>"],
  "recommendation": "<hiring recommendation>",
  "nextSteps": ["<step1>", "<step2>", "<step3>"]
}`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 1000,
      temperature: 0.7,
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const report = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : {
          sessionId,
          totalQuestions: userAnswers.length,
          averageScore,
          strengths: ["Clear communication", "Problem-solving", "Technical knowledge"],
          improvements: ["Provide examples", "Ask clarifying questions", "Time management"],
          recommendation: "Strong candidate with good potential",
          nextSteps: ["Practice more technical questions", "Work on storytelling", "Mock interviews"],
        }

    return Response.json(report)
  } catch (error) {
    console.error("Error generating session report:", error)
    return Response.json({ error: "Failed to generate report" }, { status: 500 })
  }
}