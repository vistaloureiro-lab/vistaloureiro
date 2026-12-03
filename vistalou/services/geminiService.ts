
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  async generateCollectionPitch(collectionName: string) {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Gere uma breve descrição estratégica e um plano de produção inicial para uma nova coleção de vestuário chamada "${collectionName}" para uma confecção. Fale sobre materiais sugeridos e público alvo.`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text;
  },

  async analyzeFabricNeeds(fabricType: string) {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analise as necessidades técnicas e cuidados de produção para trabalhar com o tecido: ${fabricType}. Inclua agulhas recomendadas e temperatura de passagem. Responda em formato JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            needleType: { type: Type.STRING },
            ironTemp: { type: Type.STRING },
            technicalTips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["needleType", "ironTemp", "technicalTips"]
        }
      }
    });
    return JSON.parse(response.text);
  }
};
