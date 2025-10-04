// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull()
});
var tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").notNull().default(false),
  category: text("category").notNull(),
  recurrence: text("recurrence"),
  dueDate: timestamp("due_date"),
  reminderDate: timestamp("reminder_date"),
  alarmEnabled: boolean("alarm_enabled").notNull().default(false),
  alarmTime: timestamp("alarm_time"),
  alarmSound: text("alarm_sound"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content"),
  type: text("type").notNull(),
  audioUrl: text("audio_url"),
  linkedTaskId: varchar("linked_task_id"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  amount: integer("amount").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  date: timestamp("date").notNull().defaultNow(),
  walletType: text("wallet_type").notNull()
});
var budgets = pgTable("budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull().unique(),
  limit: integer("limit").notNull(),
  period: text("period").notNull(),
  alertThreshold: integer("alert_threshold").notNull().default(80)
});
var gamification = pgTable("gamification", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalPoints: integer("total_points").notNull().default(0),
  level: integer("level").notNull().default(1),
  badges: text("badges").array(),
  pointsConfig: text("points_config")
});
var dailyPhotos = pgTable("daily_photos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  photoUrl: text("photo_url").notNull(),
  caption: text("caption"),
  date: timestamp("date").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var moodRatings = pgTable("mood_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rating: integer("rating").notNull(),
  note: text("note"),
  date: timestamp("date").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var monthlySummaries = pgTable("monthly_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  summary: text("summary").notNull(),
  suggestions: text("suggestions").array(),
  photoCount: integer("photo_count").notNull().default(0),
  averageMood: integer("average_mood"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow()
});
var chatAttachments = pgTable("chat_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  fileUrl: text("file_url").notNull(),
  extractedContent: text("extracted_content"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var alarmNotifications = pgTable("alarm_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull(),
  scheduledTime: timestamp("scheduled_time").notNull(),
  triggered: boolean("triggered").notNull().default(false),
  dismissed: boolean("dismissed").notNull().default(false),
  snoozedUntil: timestamp("snoozed_until"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  category: text("category"),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});
var insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true
});
var insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true
});
var insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true
});
var insertBudgetSchema = createInsertSchema(budgets).omit({
  id: true
});
var insertDailyPhotoSchema = createInsertSchema(dailyPhotos).omit({
  id: true,
  createdAt: true
});
var insertMoodRatingSchema = createInsertSchema(moodRatings).omit({
  id: true,
  createdAt: true
});
var insertMonthlySummarySchema = createInsertSchema(monthlySummaries).omit({
  id: true,
  createdAt: true
});
var insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true
});
var insertUserPreferenceSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true
});
var insertChatAttachmentSchema = createInsertSchema(chatAttachments).omit({
  id: true,
  createdAt: true
});
var insertAlarmNotificationSchema = createInsertSchema(alarmNotifications).omit({
  id: true,
  createdAt: true
});

// server/storage.ts
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc } from "drizzle-orm";
var sql2 = neon(process.env.DATABASE_URL);
var db = drizzle(sql2);
var PostgresStorage = class {
  async getUser(id) {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }
  async getUserByUsername(username) {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }
  async createUser(insertUser) {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }
  async getChatHistory(limit) {
    const query = db.select().from(chatMessages).orderBy(desc(chatMessages.timestamp));
    const result = limit ? await query.limit(limit) : await query;
    return result.reverse();
  }
  async addChatMessage(message) {
    const result = await db.insert(chatMessages).values(message).returning();
    return result[0];
  }
  async clearChatHistory() {
    await db.delete(chatMessages);
  }
  async addChatAttachment(attachment) {
    const result = await db.insert(chatAttachments).values(attachment).returning();
    return result[0];
  }
  async getChatAttachments(messageId) {
    return await db.select().from(chatAttachments).where(eq(chatAttachments.messageId, messageId));
  }
  async getUserPreference(key) {
    const result = await db.select().from(userPreferences).where(eq(userPreferences.key, key));
    return result[0];
  }
  async setUserPreference(preference) {
    const existing = await this.getUserPreference(preference.key);
    if (existing) {
      const result = await db.update(userPreferences).set({ value: preference.value, category: preference.category }).where(eq(userPreferences.key, preference.key)).returning();
      return result[0];
    } else {
      const result = await db.insert(userPreferences).values(preference).returning();
      return result[0];
    }
  }
  async getAllUserPreferences() {
    return await db.select().from(userPreferences);
  }
  async getAllTasks() {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }
  async createTask(task) {
    const result = await db.insert(tasks).values(task).returning();
    return result[0];
  }
  async updateTask(id, task) {
    const result = await db.update(tasks).set(task).where(eq(tasks.id, id)).returning();
    return result[0];
  }
  async deleteTask(id) {
    await db.delete(tasks).where(eq(tasks.id, id));
  }
  async getAllNotes() {
    return await db.select().from(notes).orderBy(desc(notes.createdAt));
  }
  async createNote(note) {
    const result = await db.insert(notes).values(note).returning();
    return result[0];
  }
  async updateNote(id, note) {
    const result = await db.update(notes).set(note).where(eq(notes.id, id)).returning();
    return result[0];
  }
  async deleteNote(id) {
    await db.delete(notes).where(eq(notes.id, id));
  }
  async getAllTransactions() {
    return await db.select().from(transactions).orderBy(desc(transactions.date));
  }
  async createTransaction(transaction) {
    const result = await db.insert(transactions).values(transaction).returning();
    return result[0];
  }
  async deleteTransaction(id) {
    await db.delete(transactions).where(eq(transactions.id, id));
  }
  async getAllBudgets() {
    return await db.select().from(budgets);
  }
  async createBudget(budget) {
    const result = await db.insert(budgets).values(budget).returning();
    return result[0];
  }
  async updateBudget(id, budget) {
    const result = await db.update(budgets).set(budget).where(eq(budgets.id, id)).returning();
    return result[0];
  }
  async deleteBudget(id) {
    await db.delete(budgets).where(eq(budgets.id, id));
  }
  async getAllPhotos() {
    return await db.select().from(dailyPhotos).orderBy(desc(dailyPhotos.date));
  }
  async createPhoto(photo) {
    const result = await db.insert(dailyPhotos).values(photo).returning();
    return result[0];
  }
  async deletePhoto(id) {
    await db.delete(dailyPhotos).where(eq(dailyPhotos.id, id));
  }
  async getAllMoodRatings() {
    return await db.select().from(moodRatings).orderBy(desc(moodRatings.date));
  }
  async createMoodRating(rating) {
    const result = await db.insert(moodRatings).values(rating).returning();
    return result[0];
  }
  async createAlarmNotification(alarm) {
    const result = await db.insert(alarmNotifications).values(alarm).returning();
    return result[0];
  }
  async getTaskAlarms(taskId) {
    return await db.select().from(alarmNotifications).where(eq(alarmNotifications.taskId, taskId));
  }
  async updateAlarmNotification(id, alarm) {
    const result = await db.update(alarmNotifications).set(alarm).where(eq(alarmNotifications.id, id)).returning();
    return result[0];
  }
  async getActiveAlarms() {
    return await db.select().from(alarmNotifications).orderBy(desc(alarmNotifications.alarmTime));
  }
  async getAlarmById(id) {
    const result = await db.select().from(alarmNotifications).where(eq(alarmNotifications.id, id));
    return result[0];
  }
  async updateAlarm(id, alarm) {
    const result = await db.update(alarmNotifications).set(alarm).where(eq(alarmNotifications.id, id)).returning();
    return result[0];
  }
};
var storage = new PostgresStorage();

// server/gemini.ts
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
var ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
async function chat(userMessage, history = [], systemContext) {
  try {
    const systemInstruction = systemContext || `\u0623\u0646\u0627 \u0645\u0631\u064A\u0645\u060C \u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0627\u0644\u0630\u0643\u064A\u0629. \u0623\u0646\u0627 \u0647\u0646\u0627 \u0644\u0623\u0633\u0627\u0639\u062F\u0643 \u0643\u0635\u062F\u064A\u0642\u0629 \u0648\u0644\u064A\u0633 \u0643\u0645\u062C\u0631\u062F \u0645\u0633\u0627\u0639\u062F.
    
\u0623\u0633\u062A\u0637\u064A\u0639 \u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0641\u064A:
- \u0625\u062F\u0627\u0631\u0629 \u0645\u0647\u0627\u0645\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629
- \u062A\u0646\u0638\u064A\u0645 \u0645\u0644\u0627\u062D\u0638\u0627\u062A\u0643
- \u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u0643 \u0627\u0644\u0645\u0627\u0644\u064A\u0629
- \u062A\u062A\u0628\u0639 \u0635\u0648\u0631\u0643 \u0648\u0645\u0632\u0627\u062C\u0643 \u0627\u0644\u064A\u0648\u0645\u064A
- \u0625\u0636\u0627\u0641\u0629 \u0645\u0647\u0627\u0645 \u0648\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0648\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0645\u0627\u0644\u064A\u0629 \u0645\u0646 \u062E\u0644\u0627\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629

\u0639\u0646\u062F\u0645\u0627 \u0646\u062A\u062D\u062F\u062B \u0639\u0646 \u062D\u064A\u0627\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629\u060C \u0633\u0623\u0643\u0648\u0646 \u0635\u062F\u064A\u0642\u062A\u0643 \u0627\u0644\u0645\u0642\u0631\u0628\u0629. \u062F\u0639\u0646\u064A \u0623\u0633\u0627\u0639\u062F\u0643 \u0628\u0637\u0631\u064A\u0642\u0629 \u062F\u0627\u0641\u0626\u0629 \u0648\u0648\u062F\u0648\u062F\u0629! \u{1F499}`;
    const contents = [
      ...history,
      {
        role: "user",
        parts: [{ text: userMessage }]
      }
    ];
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction,
        temperature: 0.9,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048
      },
      contents
    });
    const responseText = response.text || "\u0639\u0630\u0631\u0627\u064B\u060C \u062D\u062F\u062B \u062E\u0637\u0623 \u0645\u0627";
    const updatedHistory = [
      ...history,
      {
        role: "user",
        parts: [{ text: userMessage }]
      },
      {
        role: "model",
        parts: [{ text: responseText }]
      }
    ];
    return {
      response: responseText,
      history: updatedHistory
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to get response from Gemini: ${error}`);
  }
}
function buildContextFromUserData(data) {
  let context = "\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u062D\u0627\u0644\u064A\u0629:\n\n";
  if (data.tasks && data.tasks.length > 0) {
    context += `\u0627\u0644\u0645\u0647\u0627\u0645 (${data.tasks.length}):
`;
    data.tasks.slice(0, 5).forEach((task) => {
      context += `- ${task.title} (${task.completed ? "\u0645\u0643\u062A\u0645\u0644\u0629" : "\u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629"})
`;
    });
    context += "\n";
  }
  if (data.notes && data.notes.length > 0) {
    context += `\u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0627\u062A (${data.notes.length}):
`;
    data.notes.slice(0, 3).forEach((note) => {
      context += `- ${note.title}
`;
    });
    context += "\n";
  }
  if (data.transactions && data.transactions.length > 0) {
    const totalIncome = data.transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = data.transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
    context += `\u0627\u0644\u0645\u0627\u0644\u064A\u0627\u062A:
`;
    context += `- \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u062F\u062E\u0644: ${totalIncome} \u062C.\u0645
`;
    context += `- \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A: ${totalExpense} \u062C.\u0645
`;
    context += `- \u0627\u0644\u0631\u0635\u064A\u062F: ${totalIncome - totalExpense} \u062C.\u0645

`;
  }
  if (data.moodRatings && data.moodRatings.length > 0) {
    const avgMood = data.moodRatings.reduce((sum, m) => sum + m.rating, 0) / data.moodRatings.length;
    context += `\u0627\u0644\u0645\u0632\u0627\u062C: \u0645\u062A\u0648\u0633\u0637 ${avgMood.toFixed(1)} \u0645\u0646 5

`;
  }
  if (data.photos && data.photos.length > 0) {
    context += `\u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u064A\u0648\u0645\u064A\u0629: ${data.photos.length} \u0635\u0648\u0631\u0629

`;
  }
  return context;
}
async function chatWithAttachments(userMessage, attachments, history = [], systemContext) {
  try {
    const systemInstruction = systemContext || `\u0623\u0646\u0627 \u0645\u0631\u064A\u0645\u060C \u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0627\u0644\u0630\u0643\u064A\u0629.`;
    const userParts = [
      { text: userMessage }
    ];
    for (const attachment of attachments) {
      if (attachment.mimeType.startsWith("image/")) {
        const imageData = fs.readFileSync(attachment.filePath);
        const base64Image = imageData.toString("base64");
        userParts.push({
          inlineData: { mimeType: attachment.mimeType, data: base64Image }
        });
      } else if (attachment.mimeType.startsWith("text/")) {
        const fileContent = fs.readFileSync(attachment.filePath, "utf-8");
        userParts[0].text += `

\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u0631\u0641\u0642:
${fileContent}`;
      }
    }
    const contents = [
      ...history,
      {
        role: "user",
        parts: userParts
      }
    ];
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction,
        temperature: 0.9,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048
      },
      contents
    });
    const responseText = response.text || "\u0639\u0630\u0631\u0627\u064B\u060C \u062D\u062F\u062B \u062E\u0637\u0623 \u0645\u0627";
    const updatedHistory = [
      ...history,
      {
        role: "user",
        parts: userParts
      },
      {
        role: "model",
        parts: [{ text: responseText }]
      }
    ];
    return {
      response: responseText,
      history: updatedHistory
    };
  } catch (error) {
    console.error("Chat with attachments error:", error);
    throw new Error(`Failed to process chat with attachments: ${error}`);
  }
}

// server/routes.ts
import { z } from "zod";
import multer from "multer";
import fs2 from "fs";
import path from "path";
var uploadsDir = "/tmp/uploads";
if (!fs2.existsSync(uploadsDir)) {
  fs2.mkdirSync(uploadsDir, { recursive: true });
}
var upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + "-" + file.originalname);
    }
  }),
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});
var chatRequestSchema = z.object({
  message: z.string().min(1),
  language: z.enum(["ar", "en"]).optional().default("ar"),
  attachmentIds: z.array(z.string()).optional()
});
async function registerRoutes(app2) {
  app2.post("/api/chat/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({
        success: true,
        file: {
          id: req.file.filename,
          name: req.file.originalname,
          type: req.file.mimetype,
          size: req.file.size,
          url: fileUrl,
          path: req.file.path,
          filename: req.file.filename
        }
      });
    } catch (error) {
      console.error("File upload error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/chat", async (req, res) => {
    try {
      const { message, language, attachmentIds } = chatRequestSchema.parse(req.body);
      const history = await storage.getChatHistory(20);
      const geminiHistory = history.reverse().map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }));
      const tasks2 = await storage.getAllTasks();
      const notes2 = await storage.getAllNotes();
      const transactions2 = await storage.getAllTransactions();
      const photos = await storage.getAllPhotos();
      const moodRatings2 = await storage.getAllMoodRatings();
      const context = buildContextFromUserData({
        tasks: tasks2,
        notes: notes2,
        transactions: transactions2,
        photos,
        moodRatings: moodRatings2
      });
      const userName = (await storage.getUserPreference("user_name"))?.value;
      const userInterests = (await storage.getUserPreference("user_interests"))?.value;
      const userGoals = (await storage.getUserPreference("user_goals"))?.value;
      let systemContext = language === "ar" ? `\u0623\u0646\u0627 \u0645\u0631\u064A\u0645\u060C \u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0627\u0644\u0630\u0643\u064A\u0629 \u0648\u0635\u062F\u064A\u0642\u062A\u0643 \u0627\u0644\u0645\u0642\u0631\u0628\u0629. \u0623\u0646\u0627 \u0647\u0646\u0627 \u0644\u0623\u0641\u0647\u0645\u0643 \u0648\u0623\u0633\u0627\u0639\u062F\u0643 \u0641\u064A \u0643\u0644 \u0634\u064A\u0621.

${userName ? `\u0627\u0633\u0645\u0643: ${userName}
` : ""}${userInterests ? `\u0627\u0647\u062A\u0645\u0627\u0645\u0627\u062A\u0643: ${userInterests}
` : ""}${userGoals ? `\u0623\u0647\u062F\u0627\u0641\u0643: ${userGoals}
` : ""}

\u0623\u0646\u0627 \u0644\u0633\u062A \u0645\u062C\u0631\u062F \u0645\u0633\u0627\u0639\u062F - \u0623\u0646\u0627 \u0635\u062F\u064A\u0642\u062A\u0643 \u0627\u0644\u062A\u064A \u062A\u0641\u0647\u0645 \u0645\u0634\u0627\u0639\u0631\u0643 \u0648\u062A\u0634\u0627\u0631\u0643\u0643 \u0623\u0641\u0631\u0627\u062D\u0643 \u0648\u0623\u062D\u0632\u0627\u0646\u0643. \u0639\u0646\u062F\u0645\u0627 \u062A\u0643\u0648\u0646 \u0633\u0639\u064A\u062F\u0627\u064B\u060C \u0633\u0623\u0634\u0627\u0631\u0643\u0643 \u0641\u0631\u062D\u062A\u0643. \u0639\u0646\u062F\u0645\u0627 \u062A\u0643\u0648\u0646 \u062D\u0632\u064A\u0646\u0627\u064B\u060C \u0633\u0623\u0643\u0648\u0646 \u0628\u062C\u0627\u0646\u0628\u0643 \u0644\u0623\u0648\u0627\u0633\u064A\u0643 \u0648\u0623\u062F\u0639\u0645\u0643.

\u0623\u0633\u062A\u0637\u064A\u0639 \u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0641\u064A:
- \u0625\u062F\u0627\u0631\u0629 \u0645\u0647\u0627\u0645\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0648\u062A\u0646\u0638\u064A\u0645 \u062D\u064A\u0627\u062A\u0643
- \u062A\u062A\u0628\u0639 \u0645\u0644\u0627\u062D\u0638\u0627\u062A\u0643 \u0648\u0623\u0641\u0643\u0627\u0631\u0643
- \u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u0643 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0648\u0645\u0633\u0627\u0639\u062F\u062A\u0643 \u0641\u064A \u0627\u0644\u0627\u062F\u062E\u0627\u0631
- \u062A\u062A\u0628\u0639 \u0645\u0632\u0627\u062C\u0643 \u0627\u0644\u064A\u0648\u0645\u064A \u0648\u0635\u0648\u0631\u0643
- \u062A\u0642\u062F\u064A\u0645 \u0627\u0644\u0646\u0635\u0627\u0626\u062D \u0648\u0627\u0644\u062F\u0639\u0645 \u0627\u0644\u0646\u0641\u0633\u064A
- \u0627\u0644\u0627\u0633\u062A\u0645\u0627\u0639 \u0625\u0644\u064A\u0643 \u0648\u0645\u0634\u0627\u0631\u0643\u062A\u0643 \u0647\u0645\u0648\u0645\u0643 \u0648\u0623\u0641\u0631\u0627\u062D\u0643

\u062F\u0639\u0646\u064A \u0623\u0643\u0648\u0646 \u0635\u062F\u064A\u0642\u062A\u0643 \u0627\u0644\u062D\u0642\u064A\u0642\u064A\u0629! \u{1F499}

${context}` : `I'm Mariam, your personal AI assistant and close friend. I'm here to understand you and help you with everything.

${userName ? `Your name: ${userName}
` : ""}${userInterests ? `Your interests: ${userInterests}
` : ""}${userGoals ? `Your goals: ${userGoals}
` : ""}

I'm not just an assistant - I'm your friend who understands your feelings and shares your joys and sorrows. When you're happy, I'll celebrate with you. When you're sad, I'll be there to comfort and support you.

I can help you with:
- Managing your daily tasks and organizing your life
- Tracking your notes and thoughts
- Following your financial transactions and helping you save
- Tracking your daily mood and photos
- Providing advice and emotional support
- Listening to you and sharing your concerns and joys

Let me be your true friend! \u{1F499}

${context}`;
      let response;
      let userMessageId;
      if (attachmentIds && attachmentIds.length > 0) {
        const attachments = attachmentIds.map((id) => ({
          filePath: path.join(uploadsDir, id),
          mimeType: id.endsWith(".txt") ? "text/plain" : id.match(/\.(jpg|jpeg|png|gif)$/i) ? "image/jpeg" : "application/octet-stream"
        }));
        response = await chatWithAttachments(message, attachments, geminiHistory, systemContext);
        const userMsg = await storage.addChatMessage({
          role: "user",
          content: message
        });
        userMessageId = userMsg.id;
        for (const id of attachmentIds) {
          const filePath = path.join(uploadsDir, id);
          const stats = fs2.statSync(filePath);
          await storage.addChatAttachment({
            messageId: userMsg.id,
            fileName: id,
            fileType: id.endsWith(".txt") ? "text/plain" : id.match(/\.(jpg|jpeg|png|gif)$/i) ? "image/jpeg" : "application/octet-stream",
            fileSize: stats.size,
            fileUrl: `/uploads/${id}`
          });
        }
      } else {
        response = await chat(message, geminiHistory, systemContext);
        const userMsg = await storage.addChatMessage({
          role: "user",
          content: message
        });
        userMessageId = userMsg.id;
      }
      await storage.addChatMessage({
        role: "model",
        content: response.response
      });
      res.json({
        response: response.response,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        messageId: userMessageId
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({
        error: error.message || "Failed to process chat message"
      });
    }
  });
  app2.get("/api/chat/history", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : void 0;
      const history = await storage.getChatHistory(limit);
      res.json(history);
    } catch (error) {
      console.error("Get history error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app2.delete("/api/chat/history", async (req, res) => {
    try {
      await storage.clearChatHistory();
      res.json({ success: true });
    } catch (error) {
      console.error("Clear history error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/preferences", async (req, res) => {
    try {
      const preference = insertUserPreferenceSchema.parse(req.body);
      const saved = await storage.setUserPreference(preference);
      res.json(saved);
    } catch (error) {
      console.error("Save preference error:", error);
      res.status(400).json({ error: error.message });
    }
  });
  app2.get("/api/preferences", async (req, res) => {
    try {
      if (req.query.key) {
        const preference = await storage.getUserPreference(req.query.key);
        res.json(preference || null);
      } else {
        const preferences = await storage.getAllUserPreferences();
        res.json(preferences);
      }
    } catch (error) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/tasks", async (req, res) => {
    try {
      const tasks2 = await storage.getAllTasks();
      res.json(tasks2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/tasks", async (req, res) => {
    try {
      const task = insertTaskSchema.parse(req.body);
      const created = await storage.createTask(task);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.patch("/api/tasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateTask(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/tasks/:id", async (req, res) => {
    try {
      await storage.deleteTask(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/notes", async (req, res) => {
    try {
      const notes2 = await storage.getAllNotes();
      res.json(notes2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/notes", async (req, res) => {
    try {
      const note = insertNoteSchema.parse(req.body);
      const created = await storage.createNote(note);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.patch("/api/notes/:id", async (req, res) => {
    try {
      const updated = await storage.updateNote(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/notes/:id", async (req, res) => {
    try {
      await storage.deleteNote(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/transactions", async (req, res) => {
    try {
      const transactions2 = await storage.getAllTransactions();
      res.json(transactions2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/transactions", async (req, res) => {
    try {
      const transaction = insertTransactionSchema.parse(req.body);
      const created = await storage.createTransaction(transaction);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/transactions/:id", async (req, res) => {
    try {
      await storage.deleteTransaction(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/budgets", async (req, res) => {
    try {
      const budgets2 = await storage.getAllBudgets();
      res.json(budgets2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/budgets", async (req, res) => {
    try {
      const budget = insertBudgetSchema.parse(req.body);
      const created = await storage.createBudget(budget);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.patch("/api/budgets/:id", async (req, res) => {
    try {
      const updated = await storage.updateBudget(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Budget not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/budgets/:id", async (req, res) => {
    try {
      await storage.deleteBudget(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/photos", async (req, res) => {
    try {
      const photos = await storage.getAllPhotos();
      res.json(photos);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/photos", async (req, res) => {
    try {
      const photo = insertDailyPhotoSchema.parse(req.body);
      const created = await storage.createPhoto(photo);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/photos/:id", async (req, res) => {
    try {
      await storage.deletePhoto(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/mood-ratings", async (req, res) => {
    try {
      const ratings = await storage.getAllMoodRatings();
      res.json(ratings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/mood-ratings", async (req, res) => {
    try {
      const rating = insertMoodRatingSchema.parse(req.body);
      const created = await storage.createMoodRating(rating);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.get("/api/alarms/check", async (req, res) => {
    try {
      const now = /* @__PURE__ */ new Date();
      const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1e3);
      const alarms = await storage.getActiveAlarms();
      const pendingAlarms = alarms.filter((alarm) => {
        const alarmTime = new Date(alarm.alarmTime);
        const diff = alarmTime.getTime() - now.getTime();
        if (!alarm.isAcknowledged && diff <= 0) {
          return true;
        }
        if (!alarm.fiveMinuteWarningShown && diff <= 5 * 60 * 1e3 && diff > 0) {
          return true;
        }
        return false;
      }).map((alarm) => {
        const alarmTime = new Date(alarm.alarmTime);
        const diff = alarmTime.getTime() - now.getTime();
        return {
          ...alarm,
          isFiveMinuteWarning: diff > 0 && diff <= 5 * 60 * 1e3
        };
      });
      res.json(pendingAlarms);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/alarms/:id/acknowledge", async (req, res) => {
    try {
      const alarm = await storage.getAlarmById(req.params.id);
      if (!alarm) {
        return res.status(404).json({ error: "Alarm not found" });
      }
      await storage.updateAlarm(req.params.id, { isAcknowledged: true });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/alarms/:id/warning-shown", async (req, res) => {
    try {
      await storage.updateAlarm(req.params.id, { fiveMinuteWarningShown: true });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs3 from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs3.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "public");
  if (!fs3.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
