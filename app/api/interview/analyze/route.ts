import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

export const maxDuration = 30

interface AnswerAnalysis {
  questionId: string
  question: string
  userAnswer: string
  score: number
  feedback: string
  keyPoints: string[]
  missingPoints: string[]
}

export async function POST(req: Request) {
  const { userAnswer, question, settings } = await req.json()

  // Create Groq provider
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  const prompt = `You are an expert interview evaluator. Analyze the following candidate response to an interview question.

Question: ${question}
Candidate Answer: ${userAnswer}
Position: ${settings.jobRole}
Difficulty Level: ${settings.difficulty}

Provide a detailed analysis in JSON format:
{
  "score": <number 0-100>,
  "feedback": "<constructive feedback on the answer>",
  "keyPoints": ["<point1>", "<point2>", "<point3>"],
  "missingPoints": ["<missing1>", "<missing2>"],
  "communicationScore": <0-100>,
  "technicalScore": <0-100>,
  "confidenceScore": <0-100>
}

Be specific and actionable in your feedback.`

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), // Using Groq's currently supported Llama 3.3 70b model
      prompt,
      maxOutputTokens: 800,
      temperature: 0.7,
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const analysis = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : {
          score: 70,
          feedback: "Good response with room for improvement",
          keyPoints: ["Clear explanation", "Relevant example"],
          missingPoints: ["More technical depth", "Specific metrics"],
          communicationScore: 75,
          technicalScore: 70,
          confidenceScore: 75,
        }

    return Response.json(analysis)
  } catch (error) {
    console.error("Error analyzing answer:", error)
    return Response.json({ error: "Failed to analyze answer" }, { status: 500 })
  }
}