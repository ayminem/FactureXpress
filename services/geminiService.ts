
import { GoogleGenAI } from '@google/genai';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'DISABLED' });

export async function generateWithGemini(prompt: string): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-04-17",
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error('Error generating content with Gemini:', error);
    throw new Error('Failed to communicate with the AI model.');
  }
}
