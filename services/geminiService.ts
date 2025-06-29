
import { GoogleGenAI } from '@google/genai';

// Use a variable to hold the initialized client.
// This prevents initializing the SDK on app load.
let ai: GoogleGenAI | null = null;

/**
 * Lazily initializes and returns the GoogleGenAI client.
 * This ensures the client is only created if an API key is available.
 * @returns The GoogleGenAI client instance or null if the API key is not set.
 */
function getAiClient(): GoogleGenAI | null {
  // If the client is already initialized, return it.
  if (ai) {
    return ai;
  }

  // Get the API key from the environment.
  const apiKey = process.env.API_KEY;

  // If the key exists, create a new client, store it, and return it.
  if (apiKey) {
    console.log("Gemini API key found. Initializing client.");
    ai = new GoogleGenAI({ apiKey });
    return ai;
  }
  
  // If no key, return null.
  console.warn("Gemini API key not found. AI features will be disabled.");
  return null;
}

export async function generateWithGemini(prompt: string): Promise<string> {
  const client = getAiClient();
  
  if (!client) {
    throw new Error("Gemini API key is not configured.");
  }
  
  try {
    const response = await client.models.generateContent({
        model: "gemini-2.5-flash-preview-04-17",
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error('Error generating content with Gemini:', error);
    throw new Error('Failed to communicate with the AI model.');
  }
}
