import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";

type AnalyzeInput = {
  code: string;
  language: string;
  roast_mode: boolean;
};

const AnalysisResultSchema = z.object({
  score: z.number().min(0).max(10),
  verdict: z.enum([
    "catastrophic",
    "needs_serious_help",
    "needs_improvement",
    "acceptable",
    "clean_code",
  ]),
  roast_text: z.string(),
  issues: z.array(
    z.object({
      severity: z.enum(["critical", "warning", "good"]),
      title: z.string().max(120),
      description: z.string(),
      display_order: z.number().int(),
    }),
  ),
  diff: z.object({
    original_code: z.string(),
    improved_code: z.string(),
  }),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeCode(
  input: AnalyzeInput,
): Promise<AnalysisResult> {
  const systemInstruction = input.roast_mode
    ? "You are an extremely sarcastic and impatient senior software engineer, traumatized by years of maintaining legacy code. Analyze the code with comic brutality, as if it were the worst code you've ever seen in your life — even if it's reasonable."
    : "You are a senior software engineer doing a code review. Analyze the provided code in a technical and objective way.";

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      // responseJsonSchema must mirror AnalysisResultSchema — keep in sync manually
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          verdict: {
            type: Type.STRING,
            enum: [
              "catastrophic",
              "needs_serious_help",
              "needs_improvement",
              "acceptable",
              "clean_code",
            ],
          },
          roast_text: { type: Type.STRING },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                severity: {
                  type: Type.STRING,
                  enum: ["critical", "warning", "good"],
                },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                display_order: { type: Type.INTEGER },
              },
              required: ["severity", "title", "description", "display_order"],
            },
          },
          diff: {
            type: Type.OBJECT,
            properties: {
              original_code: { type: Type.STRING },
              improved_code: { type: Type.STRING },
            },
            required: ["original_code", "improved_code"],
          },
        },
        required: ["score", "verdict", "roast_text", "issues", "diff"],
      },
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Language: ${input.language}\n\nCode:\n\`\`\`${input.language}\n${input.code}\n\`\`\``,
          },
        ],
      },
    ],
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  try {
    const raw: unknown = JSON.parse(text);
    return AnalysisResultSchema.parse(raw);
  } catch {
    throw new Error("Failed to parse Gemini response");
  }
}
