
import { GoogleGenAI } from "@google/genai";
import { TravelResult, UserProfile, TripType, TripDuration } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getTripTypeLabel = (type: TripType): string => {
  switch (type) {
    case 'SOLO': return '個人獨旅';
    case 'COUPLE': return '情侶出遊';
    case 'FAMILY': return '家庭旅遊 (含小孩/長輩)';
    case 'SMALL_GROUP': return '5人(含)以下小團體';
    case 'LARGE_GROUP': return '6-9人團體';
    case 'GROUP_10_20': return '10-20人中型團體';
    case 'GROUP_20_PLUS': return '20人以上大型團體';
    default: return '一般旅客';
  }
};

const getDurationLabel = (duration: TripDuration): string => {
  if (duration === '0.5') return '半日遊 (約4小時)';
  if (duration === '30+') return '30日以上深度漫遊';
  
  const days = parseInt(duration);
  if (!isNaN(days)) {
    if (days === 1) return '一日遊 (全天)';
    if (days === 2) return '二日遊 (含住宿建議)';
    return `${days}日遊`;
  }
  
  return '一日遊';
};

export const fetchTravelInfo = async (destination: string, profile: UserProfile): Promise<TravelResult> => {
  try {
    const tripLabel = getTripTypeLabel(profile.tripType);
    const durationLabel = getDurationLabel(profile.duration);
    const additionalInfoText = profile.additionalInfo ? profile.additionalInfo : '無';
    
    const prompt = `
      請針對旅遊地點「${destination}」提供詳細的旅遊資訊。
      
      使用者資料如下，請根據這些條件提供客製化的建議：
      - 出發地點：${profile.origin}
      - 年齡：${profile.age} 歲
      - 性別：${profile.gender}
      - 出遊性質：${tripLabel}
      - 旅遊天數：${durationLabel}
      - **特別需求/補充說明**：${additionalInfoText}

      請使用 Google Search 取得最新資訊 (例如最新的票價、開放時間、交通狀況)。
      同時若有地理位置相關資訊，請參考 Google Maps。

      **重要指示：**
      1. 若使用者有提供「特別需求」，請務必在行程規劃、建議與注意事項中特別考量 (例如：若提到行動不便，請強調無障礙設施；若提到素食，請推薦素食餐廳)。
      2. 針對大型團體 (${tripLabel})，請特別留意遊覽車停車、團體用餐與團體票價資訊。

      **格式要求：**
      1. 請務必回傳一個純 JSON 字串，不要使用 Markdown code block (\`\`\`json ... \`\`\`)。
      2. **嚴格遵守標準 JSON 格式**：
         - 字串內若有換行，必須使用 \\n 跳脫，不可使用實際換行符號。
         - 最後一個屬性後**不能有逗號**。
      3. **內文格式**：請在 JSON 欄位的字串中使用 Markdown 語法來加強排版：
         - 使用 **粗體** (\`**標題**\`) 來標示小標題或重點項目。
         - 使用清單符號 (\`-\` 或 \`•\`) 來條列資訊。
         - 段落之間請留空行。

      JSON 物件結構必須包含以下四個欄位：

      {
        "transportation": "詳細說明從${profile.origin}到${destination}的交通方式。請依據出遊性質(${tripLabel})推薦最適合的方案。若是團體旅遊，請包含包車或遊覽車建議。請用 **粗體** 標示不同交通工具選項 (如 **【搭乘高鐵】**)。",
        "itinerary": "請規劃一個完整的${durationLabel}行程表。如果是多日遊，請分天列出 (如 **第一天**、**第二天**)。請包含具體的時間安排與景點動線，並考慮${profile.age}歲${profile.gender}體力與興趣。若是二日以上，請順便建議住宿區域。請務必將使用者的特別需求 (${additionalInfoText}) 納入規劃。",
        "suggestions": "針對${profile.age}歲${profile.gender}且為${tripLabel}的使用者，提供適合的行程亮點或私房推薦。請用 **粗體** 標示景點名稱或活動 (如 **1. 日月潭遊船**)。請針對補充說明 (${additionalInfoText}) 提供相關建議。",
        "notes": "列出重要的注意事項，包含：開放時間、目前門票價格、建議參訪季節、團體注意事項。請用 **粗體** 標示類別 (如 **開放時間：**)。"
      }

      請使用繁體中文回答。
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        // Enable both search and maps tools
        tools: [{ googleSearch: {}, googleMaps: {} }],
      },
    });

    const text = response.text || "";
    
    let parsedContent = {
      transportation: "無法取得交通資訊，請稍後再試。",
      itinerary: "無法取得行程規劃，請稍後再試。",
      suggestions: "無法取得旅遊建議，請稍後再試。",
      notes: "無法取得注意事項，請稍後再試。"
    };

    try {
      // Attempt to extract JSON object if mixed with text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      let jsonString = jsonMatch ? jsonMatch[0] : text;

      // --- JSON Sanitization Logic ---

      // 1. Fix unescaped newlines/tabs inside strings (Common LLM Error)
      // This regex finds string literals: "..."
      // Inside the string, it replaces literal newlines with \n, etc.
      jsonString = jsonString.replace(/"((?:[^"\\]|\\.)*)"/g, (match) => {
          return match
              .replace(/\n/g, '\\n')
              .replace(/\r/g, '\\r')
              .replace(/\t/g, '\\t');
      });

      // 2. Remove trailing commas in objects: { "a": 1, } -> { "a": 1 }
      jsonString = jsonString.replace(/,\s*}/g, '}');
      
      // 3. Remove trailing commas in arrays: [ 1, 2, ] -> [ 1, 2 ]
      jsonString = jsonString.replace(/,\s*]/g, ']');

      // --- End Sanitization ---

      parsedContent = JSON.parse(jsonString);
    } catch (e) {
      console.error("Failed to parse JSON response:", e, "Raw text:", text);
      
      // Fallback: If JSON parsing fails, try to provide raw text in suggestions
      // but keeping the UI structure intact
      if (text.trim().length > 0) {
          parsedContent.suggestions = "系統解析回傳資料時發生錯誤，以下為原始回覆：\n\n" + text;
          parsedContent.transportation = "請參考下方建議欄位";
          parsedContent.itinerary = "請參考下方建議欄位";
          parsedContent.notes = "請參考下方建議欄位";
      }
    }

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

    return {
      content: parsedContent,
      groundingMetadata: groundingMetadata as any,
    };

  } catch (error) {
    console.error("Error fetching travel info:", error);
    throw error;
  }
};
