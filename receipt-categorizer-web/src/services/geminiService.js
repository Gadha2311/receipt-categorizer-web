import axios from "axios";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const MODEL = "gemini-3.6-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

const EXTRACTION_PROMPT = `You are a receipt-scanning assistant. Look at this receipt image and extract structured data.

Return ONLY valid JSON (no markdown, no code fences, no explanation) matching this exact schema:

{
  "vendor": "string - store or business name",
  "date": "string - YYYY-MM-DD format, infer if partially visible",
  "total": number,
  "subtotal": number,
  "tax": number,
  "category": "string - one of: Groceries, Dining, Transportation, Utilities, Shopping, Entertainment, Healthcare, Other",
  "items": [
    { "name": "string", "price": number, "quantity": number }
  ],
  "paymentMethod": "string or null",
  "confidence": "high | medium | low - your confidence in this extraction"
}

Rules:
- If a field is unreadable, use null (or 0 for numbers) rather than guessing wildly.
- Infer the category from vendor name and items even if not explicitly stated.
- Sum of item prices should roughly match subtotal; use your best judgment if the receipt is blurry.
- Respond with raw JSON only.`;

// Converts a File/Blob into the raw base64 payload Gemini expects
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // strip the "data:image/jpeg;base64," prefix
      const result = reader.result;
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function extractReceiptData(file) {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      error: "No Gemini API key found. Add VITE_GEMINI_API_KEY to your .env file.",
    };
  }

  try {
    const base64Image = await fileToBase64(file);

    const requestBody = {
      contents: [
        {
          parts: [
            { text: EXTRACTION_PROMPT },
            {
              inline_data: {
                mime_type: file.type || "image/jpeg",
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    };

    const response = await axios.post(API_URL, requestBody, {
      headers: { "Content-Type": "application/json" },
      timeout: 30000,
    });

    const textOutput = response.data.candidates[0].content.parts[0].text;
    const cleaned = textOutput.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return { success: true, data: parsed };
  } catch (error) {
    console.error("Gemini extraction error:", error?.response?.data || error.message);
    return {
      success: false,
      error:
        error?.response?.data?.error?.message ||
        "Failed to extract receipt data. Check your connection and API key.",
    };
  }
}
