import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

export async function POST(req: Request) {
  const { sessionId, userAnswer, settings, messageHistory } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  const conversationContext = messageHistory
    .map((msg: any) => `${msg.role === "user" ? "Candidate" : "Interviewer"}: ${msg.content}`)
    .join("\n")

  const prompt = `You are an experienced hiring manager conducting a ${settings.difficulty} level interview for a ${settings.jobRole} position.

Interview Context:
${conversationContext}
Candidate: ${userAnswer}

Based on the candidate's answer, provide:
1. A brief acknowledgment of their response
2. A follow-up question or the next interview question

Keep your response concise and professional. Generate the next question that progresses the interview naturally.`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 400,
      temperature: 0.7,
    })

    return Response.json({
      nextQuestion: text,
      sessionId,
    })
  } catch (error) {
    console.error("Error generating next question:", error)
    return Response.json({ error: "Failed to generate next question" }, { status: 500 })
  }
}