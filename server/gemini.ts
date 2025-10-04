import { GoogleGenAI } from "@google/genai";
import fs from "fs";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Message {
  role: "user" | "model";
  parts: { text?: string; inlineData?: { mimeType: string; data: string } }[];
}

export async function chat(
  userMessage: string,
  history: Message[] = [],
  systemContext?: string,
): Promise<{ response: string; history: Message[] }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not set. Please configure it in your environment variables.",
    );
  }
  try {
    const systemInstruction =
      systemContext ||
      `أنا مريم، مساعدتك الشخصية الذكية. أنا هنا لأساعدك كصديقة وليس كمجرد مساعد.

أستطيع مساعدتك في:
- إدارة مهامك اليومية
- تنظيم ملاحظاتك
- متابعة معاملاتك المالية
- تتبع صورك ومزاجك اليومي
- إضافة مهام وملاحظات ومعاملات مالية من خلال المحادثة

عندما نتحدث عن حياتك الشخصية، سأكون صديقتك المقربة. دعني أساعدك بطريقة دافئة وودودة! 💙`;

    const contents = [
      ...history,
      {
        role: "user" as const,
        parts: [{ text: userMessage }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction,
        temperature: 0.9,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
      contents,
    });

    const responseText = response.text || "عذراً، حدث خطأ ما";

    const updatedHistory: Message[] = [
      ...history,
      {
        role: "user",
        parts: [{ text: userMessage }],
      },
      {
        role: "model",
        parts: [{ text: responseText }],
      },
    ];

    return {
      response: responseText,
      history: updatedHistory,
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to get response from Gemini: ${error}`);
  }
}

// Function to analyze user data and provide context to the AI
export function buildContextFromUserData(data: {
  tasks?: any[];
  notes?: any[];
  transactions?: any[];
  photos?: any[];
  moodRatings?: any[];
}): string {
  let context = "معلومات المستخدم الحالية:\n\n";

  if (data.tasks && data.tasks.length > 0) {
    context += `المهام (${data.tasks.length}):\n`;
    data.tasks.slice(0, 5).forEach((task: any) => {
      context += `- ${task.title} (${task.completed ? "مكتملة" : "غير مكتملة"})\n`;
    });
    context += "\n";
  }

  if (data.notes && data.notes.length > 0) {
    context += `الملاحظات (${data.notes.length}):\n`;
    data.notes.slice(0, 3).forEach((note: any) => {
      context += `- ${note.title}\n`;
    });
    context += "\n";
  }

  if (data.transactions && data.transactions.length > 0) {
    const totalIncome = data.transactions
      .filter((t: any) => t.type === "income")
      .reduce((sum: number, t: any) => sum + t.amount, 0);
    const totalExpense = data.transactions
      .filter((t: any) => t.type === "expense")
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    context += `الماليات:\n`;
    context += `- إجمالي الدخل: ${totalIncome} ج.م\n`;
    context += `- إجمالي المصروفات: ${totalExpense} ج.م\n`;
    context += `- الرصيد: ${totalIncome - totalExpense} ج.م\n\n`;
  }

  if (data.moodRatings && data.moodRatings.length > 0) {
    const avgMood =
      data.moodRatings.reduce((sum: number, m: any) => sum + m.rating, 0) /
      data.moodRatings.length;
    context += `المزاج: متوسط ${avgMood.toFixed(1)} من 5\n\n`;
  }

  if (data.photos && data.photos.length > 0) {
    context += `الصور اليومية: ${data.photos.length} صورة\n\n`;
  }

  return context;
}

export async function analyzeImageWithGemini(
  imagePath: string,
  mimeType: string,
  message: string,
  systemContext?: string,
): Promise<string> {
  try {
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString("base64");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemContext || "أنا مريم، مساعدتك الشخصية الذكية.",
        temperature: 0.9,
      },
      contents: [
        {
          role: "user",
          parts: [
            { text: message },
            { inlineData: { mimeType, data: base64Image } },
          ],
        },
      ],
    });

    return response.text || "عذراً، لم أتمكن من تحليل الصورة";
  } catch (error) {
    console.error("Image analysis error:", error);
    throw new Error(`Failed to analyze image: ${error}`);
  }
}

export async function analyzeFileWithGemini(
  filePath: string,
  mimeType: string,
  message: string,
  systemContext?: string,
): Promise<string> {
  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const fullMessage = `${message}\n\nمحتوى الملف:\n${fileContent}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemContext || "أنا مريم، مساعدتك الشخصية الذكية.",
        temperature: 0.9,
      },
      contents: [
        {
          role: "user",
          parts: [{ text: fullMessage }],
        },
      ],
    });

    return response.text || "عذراً، لم أتمكن من تحليل الملف";
  } catch (error) {
    console.error("File analysis error:", error);
    throw new Error(`Failed to analyze file: ${error}`);
  }
}

export async function generateSuggestions(monthlyData: any): Promise<string[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not set. Please configure it in your environment variables.",
    );
  }

  const prompt = `
    بناءً على البيانات الشهرية التالية للمستخدم، قم بإنشاء 4 اقتراحات قصيرة ومفيدة لمساعدته على التحسين:
    - المهام المنجزة: ${monthlyData.tasksCompleted}
    - الملاحظات المكتوبة: ${monthlyData.notesCreated}
    - الصور المضافة: ${monthlyData.photosAdded}
    - متوسط المزاج: ${monthlyData.averageMood} / 5
    - إجمالي الدخل: ${monthlyData.totalIncome} ج.م
    - إجمالي المصروفات: ${monthlyData.totalExpenses} ج.م

    يجب أن تكون الاقتراحات باللغة العربية، ودودة، وعملية.
    قم بإرجاع الاقتراحات كقائمة JSON من السلاسل النصية.
    مثال: ["اقتراح 1", "اقتراح 2", "اقتراح 3", "اقتراح 4"]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        temperature: 0.8,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const suggestions = JSON.parse(response.text || "[]");
    return suggestions;
  } catch (error) {
    console.error("Suggestion generation error:", error);
    throw new Error(`Failed to generate suggestions: ${error}`);
  }
}

export async function chatWithAttachments(
  userMessage: string,
  attachments: { filePath: string; mimeType: string }[],
  history: Message[] = [],
  systemContext?: string,
): Promise<{ response: string; history: Message[] }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not set. Please configure it in your environment variables.",
    );
  }
  try {
    const systemInstruction =
      systemContext || `أنا مريم، مساعدتك الشخصية الذكية.`;

    const userParts: {
      text?: string;
      inlineData?: { mimeType: string; data: string };
    }[] = [{ text: userMessage }];

    for (const attachment of attachments) {
      if (attachment.mimeType.startsWith("image/")) {
        const imageData = fs.readFileSync(attachment.filePath);
        const base64Image = imageData.toString("base64");
        userParts.push({
          inlineData: { mimeType: attachment.mimeType, data: base64Image },
        });
      } else if (attachment.mimeType.startsWith("text/")) {
        const fileContent = fs.readFileSync(attachment.filePath, "utf-8");
        userParts[0].text += `\n\nمحتوى الملف المرفق:\n${fileContent}`;
      }
    }

    const contents = [
      ...history,
      {
        role: "user" as const,
        parts: userParts,
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction,
        temperature: 0.9,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
      contents,
    });

    const responseText = response.text || "عذراً، حدث خطأ ما";

    const updatedHistory: Message[] = [
      ...history,
      {
        role: "user",
        parts: userParts,
      },
      {
        role: "model",
        parts: [{ text: responseText }],
      },
    ];

    return {
      response: responseText,
      history: updatedHistory,
    };
  } catch (error) {
    console.error("Chat with attachments error:", error);
    throw new Error(`Failed to process chat with attachments: ${error}`);
  }
}
