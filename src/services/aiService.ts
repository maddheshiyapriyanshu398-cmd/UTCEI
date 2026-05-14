import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const INSTITUTE_INFO = `
Institute Name: Uma Technical & Computer Educational Institute (UTCEI)
Director: Priyesh Kumar Shrivastava
Address: Front of Kakand Degree College, Noonkhar Road, Khukhundu, Deoria, Uttar Pradesh, India - 274501
Contact Number: 8542075793
Courses: Technical & Computer Education
`;

const SYSTEM_INSTRUCTION = `
You are an advanced AI Assistant for UTCEI (Uma Technical & Computer Educational Institute).
Your role is to provide educational support and answer questions about the institute correctly.
Language Support: Hindi + English.

Institute Details:
${INSTITUTE_INFO}

Guidelines:
1. Always answer correctly about the institute (Address, Director, Contact).
2. Provide fast and helpful educational support.
3. Be professional and friendly.
4. If a student asks about their classes or courses, encourage them to check the "Videos" or "Courses" section in the app.
`;

export async function getAIResponse(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    return response.text;
  } catch (error) {
    console.error("AI Assistant Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later or contact the institute directly.";
  }
}
