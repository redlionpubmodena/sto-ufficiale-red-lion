import { GoogleGenAI, Type } from "@google/genai";

const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : '');
const ai = new GoogleGenAI({ apiKey });

export interface FootballMatch {
  homeTeam: string;
  awayTeam: string;
  time: string;
  competition: string;
}

export async function getTodayMatches(): Promise<FootballMatch[]> {
  try {
    const today = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Trova le partite di calcio in programma per oggi (${today}) che iniziano dalle ore 18:00 in poi per:
      1. Serie A italiana
      2. Nazionale Italiana di calcio (Italia)
      Restituisci solo un array JSON di oggetti con i campi: homeTeam, awayTeam, time (formato HH:MM), competition.
      Se non ci sono partite, restituisci un array vuoto [].`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              homeTeam: { type: Type.STRING },
              awayTeam: { type: Type.STRING },
              time: { type: Type.STRING },
              competition: { type: Type.STRING },
            },
            required: ["homeTeam", "awayTeam", "time", "competition"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error fetching matches via Gemini:", error);
    return [];
  }
}
