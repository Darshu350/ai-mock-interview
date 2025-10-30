import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

export async function POST(req: Request) {
  const { sessionId } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  // In a real app, you'd fetch the session data from a database
  // For now, we'll generate sample feedback
  const prompt = `Generate comprehensive interview feedback for a candidate who just completed a mock interview. 
  
  Provide the feedback in the following JSON format:
  {
    "overallScore": <number 0-100>,
    "recommendation": "<string>",
    "strengths": ["<strength1>", "<strength2>", "<strength3>"],
    "improvements": ["<improvement1>", "<improvement2>", "<improvement3>"],
    "detailedAnalysis": "<detailed analysis of the interview performance>"
  }
  
  Make the feedback realistic and constructive.`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 1000,
      temperature: 0.7,
    })

    // Parse the JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const feedback = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : {
          overallScore: 75,
          recommendation: "Good performance with room for improvement",
          strengths: ["Clear communication", "Problem-solving approach", "Technical knowledge"],
          improvements: ["Provide more specific examples", "Ask clarifying questions", "Improve time management"],
          detailedAnalysis:
            "Overall, you demonstrated solid technical knowledge and communication skills. Focus on providing more concrete examples and asking clarifying questions when needed.",
        }

    return Response.json(feedback)
  } catch (error) {
    console.error("Error generating feedback:", error)
    return Response.json({ error: "Failed to generate feedback" }, { status: 500 })
  }
}