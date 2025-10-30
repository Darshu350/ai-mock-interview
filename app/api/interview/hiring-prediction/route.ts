import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

export async function POST(req: Request) {
  const { sessionData, settings } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  const prompt = `You are an expert hiring manager. Based on the following interview performance data, provide a hiring prediction and detailed analysis.

Position: ${settings.jobRole}
Industry: ${settings.industry}
Difficulty Level: ${settings.difficulty}
Average Score: ${sessionData.averageScore}%
Total Questions: ${sessionData.totalQuestions}
Communication Score: ${sessionData.communicationScore || 75}%
Technical Score: ${sessionData.technicalScore || 75}%
Confidence Score: ${sessionData.confidenceScore || 75}%

Provide a detailed hiring prediction in JSON format:
{
  "hiringDecision": "<STRONG HIRE | HIRE | MAYBE | PASS>",
  "confidenceLevel": <0-100>,
  "marketability": <0-100>,
  "readinessScore": <0-100>,
  "competitiveAdvantage": ["<advantage1>", "<advantage2>", "<advantage3>"],
  "riskFactors": ["<risk1>", "<risk2>"],
  "salaryRange": "<estimated range>",
  "recommendedRoles": ["<role1>", "<role2>", "<role3>"],
  "developmentPlan": {
    "shortTerm": ["<action1>", "<action2>"],
    "longTerm": ["<action1>", "<action2>"]
  },
  "interviewerNotes": "<detailed notes from hiring manager perspective>"
}`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 1500,
      temperature: 0.7,
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const prediction = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : {
          hiringDecision: "HIRE",
          confidenceLevel: 75,
          marketability: 80,
          readinessScore: 78,
          competitiveAdvantage: ["Strong technical foundation", "Good communication", "Problem-solving skills"],
          riskFactors: ["Limited experience", "Needs more practice"],
          salaryRange: "$120k - $150k",
          recommendedRoles: [settings.jobRole, "Senior Developer", "Tech Lead"],
          developmentPlan: {
            shortTerm: ["Practice system design", "Improve coding speed"],
            longTerm: ["Build leadership skills", "Expand technical breadth"],
          },
          interviewerNotes: "Strong candidate with good potential for growth.",
        }

    return Response.json(prediction)
  } catch (error) {
    console.error("Error generating hiring prediction:", error)
    return Response.json({ error: "Failed to generate prediction" }, { status: 500 })
  }
}