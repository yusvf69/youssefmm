import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  generateSuggestions,
  chat,
  buildContextFromUserData,
  chatWithAttachments,
} from "./gemini";
import {
  insertChatMessageSchema,
  insertUserPreferenceSchema,
  insertTaskSchema,
  insertNoteSchema,
  insertTransactionSchema,
  insertBudgetSchema,
  insertDailyPhotoSchema,
  insertMoodRatingSchema,
  insertChatAttachmentSchema,
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import fs from "fs";
import path from "path";

const uploadsDir = "/tmp/uploads";
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + "-" + file.originalname);
    },
  }),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

const chatRequestSchema = z.object({
  message: z.string().min(1),
  language: z.enum(["ar", "en"]).optional().default("ar"),
  attachmentIds: z.array(z.string()).optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/chat/upload", upload.single("file"), async (req, res) => {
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
          filename: req.file.filename,
        },
      });
    } catch (error: any) {
      console.error("File upload error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, language, attachmentIds } = chatRequestSchema.parse(
        req.body,
      );

      const history = await storage.getChatHistory(20);
      const geminiHistory = history.reverse().map((msg) => ({
        role: msg.role as "user" | "model",
        parts: [{ text: msg.content }],
      }));

      const tasks = await storage.getAllTasks();
      const notes = await storage.getAllNotes();
      const transactions = await storage.getAllTransactions();
      const photos = await storage.getAllPhotos();
      const moodRatings = await storage.getAllMoodRatings();

      const context = buildContextFromUserData({
        tasks,
        notes,
        transactions,
        photos,
        moodRatings,
      });

      const userName = (await storage.getUserPreference("user_name"))?.value;
      const userInterests = (await storage.getUserPreference("user_interests"))
        ?.value;
      const userGoals = (await storage.getUserPreference("user_goals"))?.value;

      let systemContext =
        language === "ar"
          ? `أنا مريم، مساعدتك الشخصية الذكية وصديقتك المقربة. أنا هنا لأفهمك وأساعدك في كل شيء.

${userName ? `اسمك: ${userName}\n` : ""}${userInterests ? `اهتماماتك: ${userInterests}\n` : ""}${userGoals ? `أهدافك: ${userGoals}\n` : ""}

أنا لست مجرد مساعد - أنا صديقتك التي تفهم مشاعرك وتشاركك أفراحك وأحزانك. عندما تكون سعيداً، سأشاركك فرحتك. عندما تكون حزيناً، سأكون بجانبك لأواسيك وأدعمك.

أستطيع مساعدتك في:
- إدارة مهامك اليومية وتنظيم حياتك
- تتبع ملاحظاتك وأفكارك
- متابعة معاملاتك المالية ومساعدتك في الادخار
- تتبع مزاجك اليومي وصورك
- تقديم النصائح والدعم النفسي
- الاستماع إليك ومشاركتك همومك وأفراحك

دعني أكون صديقتك الحقيقية! 💙

${context}`
          : `I'm Mariam, your personal AI assistant and close friend. I'm here to understand you and help you with everything.

${userName ? `Your name: ${userName}\n` : ""}${userInterests ? `Your interests: ${userInterests}\n` : ""}${userGoals ? `Your goals: ${userGoals}\n` : ""}

I'm not just an assistant - I'm your friend who understands your feelings and shares your joys and sorrows. When you're happy, I'll celebrate with you. When you're sad, I'll be there to comfort and support you.

I can help you with:
- Managing your daily tasks and organizing your life
- Tracking your notes and thoughts
- Following your financial transactions and helping you save
- Tracking your daily mood and photos
- Providing advice and emotional support
- Listening to you and sharing your concerns and joys

Let me be your true friend! 💙

${context}`;

      let response;
      let userMessageId;

      if (attachmentIds && attachmentIds.length > 0) {
        const attachments = attachmentIds.map((id) => ({
          filePath: path.join(uploadsDir, id),
          mimeType: id.endsWith(".txt")
            ? "text/plain"
            : id.match(/\.(jpg|jpeg|png|gif)$/i)
              ? "image/jpeg"
              : "application/octet-stream",
        }));

        response = await chatWithAttachments(
          message,
          attachments,
          geminiHistory,
          systemContext,
        );

        const userMsg = await storage.addChatMessage({
          role: "user",
          content: message,
        });
        userMessageId = userMsg.id;

        for (const id of attachmentIds) {
          const filePath = path.join(uploadsDir, id);
          const stats = fs.statSync(filePath);
          await storage.addChatAttachment({
            messageId: userMsg.id,
            fileName: id,
            fileType: id.endsWith(".txt")
              ? "text/plain"
              : id.match(/\.(jpg|jpeg|png|gif)$/i)
                ? "image/jpeg"
                : "application/octet-stream",
            fileSize: stats.size,
            fileUrl: `/uploads/${id}`,
          });
        }
      } else {
        response = await chat(message, geminiHistory, systemContext);
        const userMsg = await storage.addChatMessage({
          role: "user",
          content: message,
        });
        userMessageId = userMsg.id;
      }

      await storage.addChatMessage({
        role: "model",
        content: response.response,
      });

      res.json({
        response: response.response,
        timestamp: new Date().toISOString(),
        messageId: userMessageId,
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({
        error: error.message || "Failed to process chat message",
      });
    }
  });

  app.get("/api/chat/history", async (req, res) => {
    try {
      const limit = req.query.limit
        ? parseInt(req.query.limit as string)
        : undefined;
      const history = await storage.getChatHistory(limit);
      res.json(history);
    } catch (error: any) {
      console.error("Get history error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/chat/history", async (req, res) => {
    try {
      await storage.clearChatHistory();
      res.json({ success: true });
    } catch (error: any) {
      console.error("Clear history error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // User preferences routes
  app.post("/api/preferences", async (req, res) => {
    try {
      const preference = insertUserPreferenceSchema.parse(req.body);
      const saved = await storage.setUserPreference(preference);
      res.json(saved);
    } catch (error: any) {
      console.error("Save preference error:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/preferences", async (req, res) => {
    try {
      if (req.query.key) {
        const preference = await storage.getUserPreference(
          req.query.key as string,
        );
        res.json(preference || null);
      } else {
        const preferences = await storage.getAllUserPreferences();
        res.json(preferences);
      }
    } catch (error: any) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Tasks routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const task = insertTaskSchema.parse(req.body);
      const created = await storage.createTask(task);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateTask(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      await storage.deleteTask(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Notes routes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getAllNotes();
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const note = insertNoteSchema.parse(req.body);
      const created = await storage.createNote(note);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/notes/:id", async (req, res) => {
    try {
      const updated = await storage.updateNote(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/notes/:id", async (req, res) => {
    try {
      await storage.deleteNote(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Transactions routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const transaction = insertTransactionSchema.parse(req.body);
      const created = await storage.createTransaction(transaction);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      await storage.deleteTransaction(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Budgets routes
  app.get("/api/budgets", async (req, res) => {
    try {
      const budgets = await storage.getAllBudgets();
      res.json(budgets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/budgets", async (req, res) => {
    try {
      const budget = insertBudgetSchema.parse(req.body);
      const created = await storage.createBudget(budget);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/budgets/:id", async (req, res) => {
    try {
      const updated = await storage.updateBudget(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Budget not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/budgets/:id", async (req, res) => {
    try {
      await storage.deleteBudget(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Photos routes
  app.get("/api/photos", async (req, res) => {
    try {
      const photos = await storage.getAllPhotos();
      res.json(photos);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/photos", async (req, res) => {
    try {
      const photo = insertDailyPhotoSchema.parse(req.body);
      const created = await storage.createPhoto(photo);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/photos/:id", async (req, res) => {
    try {
      await storage.deletePhoto(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Mood ratings routes
  app.get("/api/mood-ratings", async (req, res) => {
    try {
      const ratings = await storage.getAllMoodRatings();
      res.json(ratings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/mood-ratings", async (req, res) => {
    try {
      const rating = insertMoodRatingSchema.parse(req.body);
      const created = await storage.createMoodRating(rating);
      res.json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/alarms/check", async (req, res) => {
    try {
      const now = new Date();
      const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

      const alarms = await storage.getActiveAlarms();
      const pendingAlarms = alarms
        .filter((alarm) => {
          const alarmTime = new Date(alarm.alarmTime);
          const diff = alarmTime.getTime() - now.getTime();

          if (!alarm.isAcknowledged && diff <= 0) {
            return true;
          }

          if (
            !alarm.fiveMinuteWarningShown &&
            diff <= 5 * 60 * 1000 &&
            diff > 0
          ) {
            return true;
          }

          return false;
        })
        .map((alarm) => {
          const alarmTime = new Date(alarm.alarmTime);
          const diff = alarmTime.getTime() - now.getTime();
          return {
            ...alarm,
            isFiveMinuteWarning: diff > 0 && diff <= 5 * 60 * 1000,
          };
        });

      res.json(pendingAlarms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/alarms/:id/acknowledge", async (req, res) => {
    try {
      const alarm = await storage.getAlarmById(req.params.id);
      if (!alarm) {
        return res.status(404).json({ error: "Alarm not found" });
      }

      await storage.updateAlarm(req.params.id, { isAcknowledged: true });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/alarms/:id/warning-shown", async (req, res) => {
    try {
      await storage.updateAlarm(req.params.id, {
        fiveMinuteWarningShown: true,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gamification/settings", async (req, res) => {
    try {
      const { key, value } = req.body;
      await storage.setUserPreference({
        key: `gamification:${key}`,
        value: JSON.stringify(value),
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gamification/award", async (req, res) => {
    try {
      const { action } = req.body;
      const pointsConfig = await storage.getUserPreference(
        "gamification:points",
      );
      const config = pointsConfig
        ? JSON.parse(pointsConfig.value)
        : { create_task: 10, create_note: 5, create_photo: 20 };
      const pointsToAdd = config[action] || 0;

      if (pointsToAdd > 0) {
        const state = await storage.getGamificationState();
        const newTotalPoints = (state?.totalPoints || 0) + pointsToAdd;
        // Simple leveling system: 100 points per level
        const newLevel = Math.floor(newTotalPoints / 100) + 1;
        await storage.updateGamificationState({
          totalPoints: newTotalPoints,
          level: newLevel,
        });
      }

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/gamification/settings", async (req, res) => {
    try {
      const settings = await storage.getAllUserPreferences();
      const gamificationSettings = settings.filter((s) =>
        s.key.startsWith("gamification:"),
      );
      res.json(gamificationSettings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reports/suggestions", async (req, res) => {
    try {
      const suggestions = await generateSuggestions(req.body);
      res.json(suggestions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== FOLDERS =====
  app.get("/api/folders", async (req, res) => {
    try {
      const type = req.query.type as string | undefined;
      const folders = await storage.getAllFolders(type);
      res.json(folders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/folders", async (req, res) => {
    try {
      const folder = await storage.createFolder(req.body);
      res.json(folder);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      await storage.deleteFolder(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== MUSIC LIBRARY =====
  app.get("/api/music", async (req, res) => {
    try {
      const folderId = req.query.folderId as string | undefined;
      const music = await storage.getAllMusic(folderId);
      res.json(music);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/music/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      const music = await storage.createMusic({
        title: req.body.title || req.file.originalname,
        artist: req.body.artist,
        album: req.body.album,
        duration: req.body.duration ? parseInt(req.body.duration) : null,
        fileUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        folderId: req.body.folderId,
        source: "upload",
      });

      res.json(music);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/music/:id", async (req, res) => {
    try {
      await storage.deleteMusic(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== BOOKS LIBRARY =====
  app.get("/api/books", async (req, res) => {
    try {
      const folderId = req.query.folderId as string | undefined;
      const books = await storage.getAllBooks(folderId);
      res.json(books);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/books/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      const fileType = req.file.mimetype.includes("pdf") ? "pdf" : 
                       req.file.originalname.endsWith(".epub") ? "epub" : "other";

      const book = await storage.createBook({
        title: req.body.title || req.file.originalname,
        author: req.body.author,
        description: req.body.description,
        fileUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        fileType,
        folderId: req.body.folderId,
        source: "upload",
      });

      res.json(book);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/books/:id", async (req, res) => {
    try {
      await storage.deleteBook(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== QURAN & AZKAR =====
  app.get("/api/quran/progress", async (req, res) => {
    try {
      const progress = await storage.getAllQuranProgress();
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/quran/progress", async (req, res) => {
    try {
      const progress = await storage.createQuranProgress(req.body);
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/quran/progress/:id", async (req, res) => {
    try {
      const progress = await storage.updateQuranProgress(req.params.id, req.body);
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/quran/progress/:id", async (req, res) => {
    try {
      const progress = await storage.updateQuranProgress(req.params.id, req.body);
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/azkar", async (req, res) => {
    try {
      const azkar = await storage.getAllAzkar();
      res.json(azkar);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/azkar", async (req, res) => {
    try {
      const azkar = await storage.createAzkar(req.body);
      res.json(azkar);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/azkar/:id", async (req, res) => {
    try {
      const azkar = await storage.updateAzkar(req.params.id, req.body);
      res.json(azkar);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/azkar/:id", async (req, res) => {
    try {
      const azkar = await storage.updateAzkar(req.params.id, req.body);
      res.json(azkar);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/prayer-times", async (req, res) => {
    try {
      const date = req.query.date as string || new Date().toISOString();
      const times = await storage.getPrayerTimes(date);
      res.json(times);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
