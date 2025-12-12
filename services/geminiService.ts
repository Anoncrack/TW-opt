import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const suggestSemanticName = async (classString: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        You are a CSS expert.
        Analyze the following Tailwind CSS classes and suggest a short, semantic class name (e.g., 'btn-primary', 'card-header', 'input-error').
        Return ONLY the class name (without the dot).
        
        Classes: "${classString}"
      `,
    });

    return response.text ? response.text.trim() : '';
  } catch (error) {
    console.error("Gemini API Error:", error);
    return '';
  }
};