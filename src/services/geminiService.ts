import { GoogleGenAI, Modality, Type } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const chatWithAssistant = async (message: string) => {
  const systemInstruction = `
    You are the AgroSmart Assistant, a helpful guide for a farming app called AgroSmart.
    Help users navigate features like Crop Planner, Advisory, and Market Prices.
    Be friendly, encouraging, and concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: message }] }],
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Assistant Chat Error:", error);
    return "I'm having trouble thinking right now. Please try again.";
  }
};

export const detectPlantDisease = async (imageBase64: string) => {
  try {
    const base64Data = imageBase64.split(',')[1];
    const mimeType = imageBase64.split(';')[0].split(':')[1];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{
        parts: [
          { inlineData: { data: base64Data, mimeType: mimeType } },
          { text: "Identify plant disease in this image. Return JSON: {healthy: boolean, diseaseName: string, confidence: number, pesticides: string[], precautions: string[]}. If not a leaf, set diseaseName to 'Unknown'." }
        ]
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthy: { type: Type.BOOLEAN },
            diseaseName: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            pesticides: { type: Type.ARRAY, items: { type: Type.STRING } },
            precautions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["healthy", "diseaseName", "confidence", "pesticides", "precautions"]
        }
      }
    });

    if (!response.text) throw new Error("No response from model");
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Disease Detection Error:", error);
    return {
      healthy: false,
      diseaseName: "Analysis Error",
      confidence: 0,
      pesticides: ["Check internet connection"],
      precautions: ["Try a clearer photo"]
    };
  }
};

export const getCropRecommendations = async (formData: any) => {
  const prompt = `
    Suggest 3 best crops to grow based on:
    Soil: ${formData.soilType}
    Season: ${formData.season}
    Location: ${formData.location}
    Land Size: ${formData.landSize} acres
    Water Source: ${formData.waterSource}
    Budget: ${formData.budget}
    Previous Crop: ${formData.previousCrop}
    Nitrogen: ${formData.nitrogen}
    pH: ${formData.ph}
    Temperature: ${formData.temperature}°C

    Return a JSON array of objects with:
    name, yield, profit, difficulty, waterReq, cost, duration, reason.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              yield: { type: Type.STRING },
              profit: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              waterReq: { type: Type.STRING },
              cost: { type: Type.STRING },
              duration: { type: Type.STRING },
              reason: { type: Type.STRING }
            },
            required: ["name", "yield", "profit", "difficulty", "waterReq", "cost", "duration", "reason"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Crop Recommendation Error:", error);
    throw error;
  }
};

export const getFarmingTips = async (weather: any) => {
  const prompt = `
    Based on this weather:
    Temp: ${weather.temperature}°C
    Humidity: ${weather.humidity}%
    Wind: ${weather.windSpeed} km/h
    Condition: ${weather.condition}

    Provide 3 smart farming tips for today. Return a JSON array of strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Farming Tips Error:", error);
    return ["Ensure proper irrigation", "Check for pests", "Monitor soil moisture"];
  }
};
