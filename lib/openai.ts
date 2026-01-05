import OpenAI from "openai";
import { z } from "zod";
import type { EssayType } from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Zod schema for validating OpenAI response
const EssayEvaluationSchema = z.object({
  overallScore: z.number().min(0).max(30),
  development: z.object({
    score: z.number().min(0).max(5),
    feedback: z.string(),
  }),
  organization: z.object({
    score: z.number().min(0).max(5),
    feedback: z.string(),
  }),
  languageUse: z.object({
    score: z.number().min(0).max(5),
    feedback: z.string(),
  }),
  mechanics: z.object({
    score: z.number().min(0).max(5),
    feedback: z.string(),
  }),
  mistakes: z.array(
    z.object({
      text: z.string(),
      correction: z.string(),
      explanation: z.string(),
    })
  ),
  improvements: z.array(z.string()),
  strengths: z.array(z.string()),
});

export type EssayEvaluation = z.infer<typeof EssayEvaluationSchema>;

const TOEFL_EVALUATOR_PROMPT = `You are an expert TOEFL iBT Writing evaluator. Analyze the following essay based on official ETS TOEFL scoring criteria.

Essay Type: {essayType}
Essay Text:
{essayText}

Evaluate the essay on these criteria (each 0-5 points):

1. **Development (0-5):**
   - Addresses the topic and task
   - Well-developed ideas with relevant examples
   - Clear progression of ideas

2. **Organization (0-5):**
   - Clear structure (intro, body, conclusion)
   - Effective transitions between ideas
   - Logical flow and coherence

3. **Language Use (0-5):**
   - Varied sentence structures
   - Appropriate vocabulary
   - Effective word choice

4. **Mechanics (0-5):**
   - Grammar accuracy
   - Spelling and punctuation
   - Minor errors don't impede understanding

Return your response in this exact JSON format (no markdown, just pure JSON):
{
  "overallScore": <0-30, calculated as sum of criteria × 1.5>,
  "development": {
    "score": <0-5>,
    "feedback": "Specific feedback with examples from the essay"
  },
  "organization": {
    "score": <0-5>,
    "feedback": "Specific feedback with examples from the essay"
  },
  "languageUse": {
    "score": <0-5>,
    "feedback": "Specific feedback with examples from the essay"
  },
  "mechanics": {
    "score": <0-5>,
    "feedback": "Specific feedback with examples from the essay"
  },
  "mistakes": [
    {
      "text": "original text with mistake",
      "correction": "corrected version",
      "explanation": "why this is wrong"
    }
  ],
  "improvements": [
    "Specific actionable suggestion 1",
    "Specific actionable suggestion 2",
    "Specific actionable suggestion 3"
  ],
  "strengths": [
    "What the essay does well 1",
    "What the essay does well 2"
  ]
}`;

export async function evaluateEssay(
  essayText: string,
  essayType: EssayType
): Promise<EssayEvaluation> {
  const prompt = TOEFL_EVALUATOR_PROMPT
    .replace("{essayType}", essayType === "integrated" ? "Integrated Writing" : "Independent Writing")
    .replace("{essayText}", essayText);

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: "You are a TOEFL iBT Writing evaluator. Always respond with valid JSON only, no markdown formatting.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.3,
    max_tokens: 2000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("No response from OpenAI");
  }

  const parsed = JSON.parse(content);
  const validated = EssayEvaluationSchema.parse(parsed);

  return validated;
}
