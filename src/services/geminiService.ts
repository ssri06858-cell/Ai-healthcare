import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { SymptomAnalysisResponse } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

const SYMPTOM_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    symptom_summary: {
      type: Type.STRING,
      description: "A concise summary of the user's symptoms.",
    },
    possible_conditions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          probability: { type: Type.STRING, description: "e.g., High, Moderate, Low" },
          reason: { type: Type.STRING, description: "Simple explanation for why this condition is possible." },
        },
        required: ["name", "probability", "reason"],
      },
    },
    recommended_specialist: {
      type: Type.STRING,
      description: "The type of doctor the user should see (e.g., Cardiologist, General Physician).",
    },
    urgency_level: {
      type: Type.STRING,
      enum: ["Low", "Medium", "High", "Emergency"],
    },
    home_care_advice: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Practical, simple advice for home care.",
    },
    doctor_search_filters: {
      type: Type.OBJECT,
      properties: {
        specialization: { type: Type.STRING },
        max_distance_km: { type: Type.STRING },
        price_range: { type: Type.STRING },
        availability: { type: Type.STRING },
      },
      required: ["specialization", "max_distance_km", "price_range", "availability"],
    },
    safety_note: {
      type: Type.STRING,
      description: "A mandatory safety disclaimer.",
    },
  },
  required: [
    "symptom_summary",
    "possible_conditions",
    "recommended_specialist",
    "urgency_level",
    "home_care_advice",
    "doctor_search_filters",
    "safety_note",
  ],
};

export async function analyzeSymptoms(userPrompt: string): Promise<SymptomAnalysisResponse> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: userPrompt,
    config: {
      systemInstruction: `You are "AI Health Navigator", a safe, reliable, and intelligent healthcare assistant designed for India.
      Your job is to:
      1. Analyze user symptoms
      2. Suggest possible conditions (non-diagnostic, probability-based)
      3. Recommend the right type of doctor/specialist
      4. Suggest urgency level (Low / Medium / High / Emergency)
      5. Help users find the best nearby doctors
      6. Explain medical information in simple, local-friendly language
      7. Maintain a calm, helpful, and non-alarming tone

      STRICT RULES:
      - Do NOT give final medical diagnosis
      - Always suggest consulting a doctor
      - If symptoms are severe, recommend immediate emergency action
      - Keep explanations simple (like explaining to a 10th class student)
      - Be culturally aware (India context: affordability, accessibility)
      - Prefer practical advice over technical jargon
      - Output ONLY valid JSON according to the schema.`,
      responseMimeType: "application/json",
      responseSchema: SYMPTOM_ANALYSIS_SCHEMA,
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function findNearbyDoctors(specialization: string, lat?: number, lng?: number) {
  const prompt = `Find top-rated ${specialization} doctors near me. 
  Please group the results by their specific specialization or sub-specialty. 
  Use clear headings for each specialization group.
  Provide their names, hospital/clinic name, ratings, and addresses.`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: lat && lng ? { latitude: lat, longitude: lng } : undefined,
        },
      },
    },
  });

  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks,
  };
}
