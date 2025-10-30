import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

export async function POST(req: Request) {
  const { sessionId, settings } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  const prompt = `You are an experienced hiring manager conducting a ${settings.difficulty} level interview for a ${settings.jobRole} position. 
  
  Generate 3 compelling opening questions for this interview. The questions should be ${settings.questionType === "technical" ? "technical" : settings.questionType === "behavioral" ? "behavioral" : "a mix of technical and behavioral"}.
  
  Respond with ONLY the interview questions, separated by newlines. Nothing else.`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 500,
      temperature: 0.7,
    })

    // Split the response into individual questions
    const questions = text.split('\n').filter(q => q.trim() !== '').slice(0, 3)

    return Response.json({
      initialQuestions: questions,
      sessionId,
    })
  } catch (error) {
    console.error("Error generating initial questions:", error)
    return Response.json({ error: "Failed to generate questions" }, { status: 500 })
  }
}