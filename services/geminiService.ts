import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface ValidationResponse {
  isValid: boolean;
  coinsAwarded: number;
  reason: string;
}

// Utility function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        // remove data:mime/type;base64, prefix
        resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });
};


export const validateAIChallenge = async (imageFile: File, baseObject: string, validationObject: string): Promise<ValidationResponse> => {
  try {
    const base64Image = await fileToBase64(imageFile);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
          parts: [
              {
                  inlineData: {
                      mimeType: imageFile.type,
                      data: base64Image,
                  },
              },
              {
                  text: `Analyze this image. The user was challenged to take a picture of a '${baseObject}' next to a '${validationObject}'. Does the image clearly contain both of these items? Award 20 coins for success. Respond with a JSON object.`,
              },
          ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: {
              type: Type.BOOLEAN,
              description: "True if both the base object and the validation object are clearly visible in the image.",
            },
            coinsAwarded: {
              type: Type.INTEGER,
              description: "Number of coins to award. Should be 20 if valid, 0 otherwise.",
            },
            reason: {
              type: Type.STRING,
              description: "A brief reason for the decision (e.g., 'Challenge complete!' or 'Could not detect both items.').",
            },
          },
          required: ["isValid", "coinsAwarded", "reason"],
        },
      },
    });

    const jsonText = response.text.trim();
    const result: ValidationResponse = JSON.parse(jsonText);
    return result;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    // Fallback in case of API error
    return {
      isValid: false,
      coinsAwarded: 0,
      reason: 'שגיאה בעיבוד הבקשה. אנא נסה שוב מאוחר יותר.',
    };
  }
};