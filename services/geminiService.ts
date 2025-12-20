
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

// Always initialize the Gemini client using process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateResumeSummary = async (candidateText: string): Promise<string> => {
  try {
    // Use gemini-3-flash-preview for basic text tasks like summarization
    const model = 'gemini-3-flash-preview';
    const prompt = `
      You are an expert HR assistant. Summarize the following candidate profile information into a concise 
      3-bullet point executive summary highlighting their key strengths, years of experience, and primary tech stack.
      
      Candidate Data:
      ${candidateText}
    `;

    // Access response.text as a property from GenerateContentResponse
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "No summary generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI service temporarily unavailable. Please try again later.";
  }
};

export const generateInterviewQuestions = async (role: string, skills: string[]): Promise<string[]> => {
  try {
    // Fix: Using gemini-3-pro-preview for complex technical tasks as per guidelines
    const model = 'gemini-3-pro-preview';
    const prompt = `
      Generate 5 technical interview questions for a ${role} position.
      The candidate specializes in: ${skills.join(', ')}.
    `;

    // Use responseSchema for reliable JSON output and Type enum from @google/genai
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
          },
        },
      },
    });
    
    // Access .text property and parse the JSON string result
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini API Error:", error);
    return ["Tell us about yourself.", "What are your strengths?", "Describe a challenge you overcame."];
  }
};