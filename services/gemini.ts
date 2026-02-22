
import { GoogleGenAI, Type } from "@google/genai";
import { ViralTip } from "../types";

export async function getViralTips(category: string): Promise<ViralTip[]> {
  // Creating a new instance ensures it uses the latest process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide 3 short, actionable TikTok growth tips specifically for increasing ${category} on TikTok. Focus on high-engagement trends for 2024-2025.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              category: { type: Type.STRING }
            },
            required: ["title", "content", "category"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini API Connection Error:", error);
    return [
      {
        title: "Content Quality",
        content: "High-quality lighting and clear audio are essential for TikTok's algorithm to favor your content.",
        category: category
      },
      {
        title: "Hook Strategy",
        content: "Use a strong visual or verbal hook in the first 3 seconds to keep viewers watching.",
        category: category
      }
    ];
  }
}
