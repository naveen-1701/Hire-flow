import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // In a real app, ensure this is set safely
// Note: Since this is a client-side demo, we assume the key is available or will handle the error gracefully if missing.

// Initialize the Gemini client
// We use a safe check here to avoid crashing if env is missing during pure frontend rendering
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateResumeSummary = async (candidateText: string): Promise<string> => {
  if (!ai) {
    return "API Key not configured. Unable to generate summary.";
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert HR assistant. Summarize the following candidate profile information into a concise 
      3-bullet point executive summary highlighting their key strengths, years of experience, and primary tech stack.
      
      Candidate Data:
      ${candidateText}
    `;

    const response = await ai.models.generateContent({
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
  if (!ai) {
    return ["Tell us about yourself.", "What are your strengths?", "Describe a challenge you overcame."];
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Generate 5 technical interview questions for a ${role} position.
      The candidate specializes in: ${skills.join(', ')}.
      Return ONLY a JSON array of strings. Do not include markdown formatting.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    // Clean up potential markdown code blocks from response
    let cleanText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return ["Tell us about yourself.", "What are your strengths?", "Describe a challenge you overcame."];
  }
};