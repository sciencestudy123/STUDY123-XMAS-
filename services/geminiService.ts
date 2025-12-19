
import { GoogleGenAI } from "@google/genai";
import { GiftAnalysisResult } from "../types";

const SYSTEM_INSTRUCTION = `
你是一位來自遠古石器時代的瑪利歐冒險家。
你的任務是分析聖誕交換禮物的影像。
根據影像的外觀（顏色、形狀、包裝），生成一段「原始部落冒險寶物」的描述。
風格要幽默、帶點原始人的「嗚嘎嗚嘎」感，同時結合瑪利歐冒險的元素。
字數簡短（最多 2 句話）。
語言：繁體中文 (台灣)。
範例輸出：「嗚嘎！這是一顆被火花包圍的遠古恐龍蛋，據說吃下去可以變身無敵狀態，持續 10 秒！」
`;

export const analyzeGift = async (base64Image: string): Promise<GiftAnalysisResult> => {
  try {
    if (!process.env.API_KEY) {
      return { lore: "嗚嘎！發現神秘石板，但上面的圖騰被雲霧擋住了。(API Key missing)" };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1]
            }
          },
          {
            text: "分析這份原始禮物並提供一段冒險者描述。"
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 100,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return {
      lore: response.text || "嗚嘎嗚嘎！這是一份散發著金幣光芒的神奇包裹。"
    };

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      lore: "這是一個普通的石塊，但裡面似乎藏著 1UP 蘑菇的氣息。"
    };
  }
};
