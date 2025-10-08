
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = ai.models['gemini-2.5-flash'];

export const generateBookContent = async (command: string, existingContent: string): Promise<string> => {
    const prompt = `أنت كاتب محترف ومؤلف كتب باللغة العربية.
محتوى الكتاب الحالي هو:
---
${existingContent || "الكتاب فارغ حتى الآن."}
---
الآن، يرجى كتابة الجزء التالي من الكتاب بناءً على الأمر التالي. ركز فقط على إنشاء المحتوى الجديد المطلوب، دون تكرار المحتوى السابق.
الأمر: "${command}"
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating content:", error);
        throw new Error("Failed to generate content from Gemini API.");
    }
};

export const translateBookContent = async (content: string, targetLanguage: string): Promise<string> => {
    const prompt = `Translate the following text to ${targetLanguage}. Provide only the translation, without any additional comments or explanations.

Text to translate:
---
${content}
---
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Error translating content:", error);
        throw new Error("Failed to translate content from Gemini API.");
    }
};
