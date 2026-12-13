import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import OpenAI from "openai";

export const freeai = new OpenAI({
  apiKey: process.env.FREEAI_API_KEY,
  baseURL: process.env.FREEAI_BASE_URL || "https://www.freeai.com/api/v1",
});

export async function sorFreeAI(prompt: string) {
  let lastError: unknown;

  for (let attempt = 0; attempt <= 2; attempt++) {
    try {
      const res = await freeai.chat.completions.create({
        model: process.env.FREEAI_MODEL || "auto/coding:free",
        messages: [{ role: "user", content: prompt }],
      });

      return res.choices[0]?.message?.content ?? "";
    } catch (error) {
      lastError = error;

      if (attempt === 2) {
        throw error;
      }
    }
  }

  throw lastError;
}
