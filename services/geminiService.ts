import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
// NOTE: In a real app, ensure API Key is handled securely.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPriceSuggestion = async (
  itemName: string,
  condition: string,
  category: string,
  originalPrice?: number
): Promise<{ min: number; max: number; reasoning: string }> => {
  try {
    const prompt = `
      I am a student selling a used item on a university campus marketplace.
      Item: ${itemName}
      Category: ${category}
      Condition: ${condition}
      ${originalPrice ? `Original Price: ₹${originalPrice}` : ''}

      Suggest a fair selling price range in INR (Indian Rupees).
      Considering students have low budgets but also value.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            min: { type: Type.NUMBER, description: "Minimum suggested price" },
            max: { type: Type.NUMBER, description: "Maximum suggested price" },
            reasoning: { type: Type.STRING, description: "Short explanation for the price" }
          },
          required: ["min", "max", "reasoning"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);

  } catch (error) {
    console.error("AI Price Suggestion Error:", error);
    // Fallback if AI fails or no key
    return { min: 0, max: 0, reasoning: "AI Service unavailable. Please estimate manually." };
  }
};

export const parseVoiceSearch = async (transcript: string): Promise<{ query: string, category?: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract search intent from this student's voice command: "${transcript}". 
      Return JSON with 'query' (keywords) and optional 'category' (Books, Electronics, Furniture, Cycles, Clothes, Events, Other).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING },
            category: { type: Type.STRING }
          }
        }
      }
    });
    
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { query: transcript };
  }
}