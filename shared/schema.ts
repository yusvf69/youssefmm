import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const tasks = pgTable("tasks", {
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
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content"),
  type: text("type").notNull(),
  audioUrl: text("audio_url"),
  linkedTaskId: varchar("linked_task_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  amount: integer("amount").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  date: timestamp("date").notNull().defaultNow(),
  walletType: text("wallet_type").notNull(),
});

export const budgets = pgTable("budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull().unique(),
  limit: integer("limit").notNull(),
  period: text("period").notNull(),
  alertThreshold: integer("alert_threshold").notNull().default(80),
});

export const gamification = pgTable("gamification", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalPoints: integer("total_points").notNull().default(0),
  level: integer("level").notNull().default(1),
  badges: text("badges").array(),
  pointsConfig: text("points_config"),
});

export const dailyPhotos = pgTable("daily_photos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  photoUrl: text("photo_url").notNull(),
  caption: text("caption"),
  date: timestamp("date").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const moodRatings = pgTable("mood_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rating: integer("rating").notNull(),
  note: text("note"),
  date: timestamp("date").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const monthlySummaries = pgTable("monthly_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  summary: text("summary").notNull(),
  suggestions: text("suggestions").array(),
  photoCount: integer("photo_count").notNull().default(0),
  averageMood: integer("average_mood"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const chatAttachments = pgTable("chat_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  fileUrl: text("file_url").notNull(),
  extractedContent: text("extracted_content"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const alarmNotifications = pgTable("alarm_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull(),
  scheduledTime: timestamp("scheduled_time").notNull(),
  triggered: boolean("triggered").notNull().default(false),
  dismissed: boolean("dismissed").notNull().default(false),
  snoozedUntil: timestamp("snoozed_until"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  category: text("category"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Folders for organizing content (music, books, etc.)
export const folders = pgTable("folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  name: text("name").notNull(),
  type: text("type").notNull(), // enum: 'music', 'books'
  parentId: varchar("parent_id"), // self-reference for nested folders
  color: text("color"),
  icon: text("icon"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Music Library
export const musicLibrary = pgTable("music_library", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  title: text("title").notNull(),
  artist: text("artist"),
  album: text("album"),
  duration: integer("duration"), // in seconds
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  coverArt: text("cover_art"),
  folderId: varchar("folder_id"), // references folders(id)
  source: text("source").notNull().default("upload"), // enum: 'upload', 'download'
  metadata: text("metadata"), // JSON string for additional data
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Books Library
export const booksLibrary = pgTable("books_library", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  title: text("title").notNull(),
  author: text("author"),
  description: text("description"),
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(), // enum: 'pdf', 'epub', 'mobi', etc.
  coverImage: text("cover_image"),
  folderId: varchar("folder_id"), // references folders(id)
  pages: integer("pages"),
  currentPage: integer("current_page").notNull().default(0),
  source: text("source").notNull().default("upload"), // enum: 'upload', 'download'
  metadata: text("metadata"), // JSON string
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Quran Memorization Progress
export const quranProgress = pgTable("quran_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  surahNumber: integer("surah_number").notNull(),
  ayahFrom: integer("ayah_from").notNull(),
  ayahTo: integer("ayah_to").notNull(),
  targetDate: timestamp("target_date"),
  status: text("status").notNull().default("pending"), // enum: 'pending', 'in_progress', 'memorized', 'reviewing'
  reviewSchedule: text("review_schedule"), // JSON string for spaced repetition
  lastReviewed: timestamp("last_reviewed"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Azkar (Daily Remembrances)
export const azkar = pgTable("azkar", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  title: text("title").notNull(),
  arabicText: text("arabic_text").notNull(),
  transliteration: text("transliteration"),
  translation: text("translation"),
  category: text("category").notNull(), // enum: 'morning', 'evening', 'after_prayer', 'custom'
  repetitions: integer("repetitions").notNull().default(1),
  completed: boolean("completed").notNull().default(false),
  lastCompleted: timestamp("last_completed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Prayer Times
export const prayerTimes = pgTable("prayer_times", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default("default_user"),
  date: timestamp("date").notNull(),
  fajr: text("fajr").notNull(),
  dhuhr: text("dhuhr").notNull(),
  asr: text("asr").notNull(),
  maghrib: text("maghrib").notNull(),
  isha: text("isha").notNull(),
  location: text("location"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
});

export const insertBudgetSchema = createInsertSchema(budgets).omit({
  id: true,
});

export const insertDailyPhotoSchema = createInsertSchema(dailyPhotos).omit({
  id: true,
  createdAt: true,
});

export const insertMoodRatingSchema = createInsertSchema(moodRatings).omit({
  id: true,
  createdAt: true,
});

export const insertMonthlySummarySchema = createInsertSchema(monthlySummaries).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

export const insertUserPreferenceSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true,
});

export const insertChatAttachmentSchema = createInsertSchema(chatAttachments).omit({
  id: true,
  createdAt: true,
});

export const insertAlarmNotificationSchema = createInsertSchema(alarmNotifications).omit({
  id: true,
  createdAt: true,
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
  createdAt: true,
});

export const insertMusicLibrarySchema = createInsertSchema(musicLibrary).omit({
  id: true,
  createdAt: true,
});

export const insertBooksLibrarySchema = createInsertSchema(booksLibrary).omit({
  id: true,
  createdAt: true,
});

export const insertQuranProgressSchema = createInsertSchema(quranProgress).omit({
  id: true,
  createdAt: true,
});

export const insertAzkarSchema = createInsertSchema(azkar).omit({
  id: true,
  createdAt: true,
});

export const insertPrayerTimesSchema = createInsertSchema(prayerTimes).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Budget = typeof budgets.$inferSelect;
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Gamification = typeof gamification.$inferSelect;
export type DailyPhoto = typeof dailyPhotos.$inferSelect;
export type InsertDailyPhoto = z.infer<typeof insertDailyPhotoSchema>;
export type MoodRating = typeof moodRatings.$inferSelect;
export type InsertMoodRating = z.infer<typeof insertMoodRatingSchema>;
export type MonthlySummary = typeof monthlySummaries.$inferSelect;
export type InsertMonthlySummary = z.infer<typeof insertMonthlySummarySchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatAttachment = typeof chatAttachments.$inferSelect;
export type InsertChatAttachment = z.infer<typeof insertChatAttachmentSchema>;
export type AlarmNotification = typeof alarmNotifications.$inferSelect;
export type InsertAlarmNotification = z.infer<typeof insertAlarmNotificationSchema>;
export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = z.infer<typeof insertUserPreferenceSchema>;
export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type MusicLibrary = typeof musicLibrary.$inferSelect;
export type InsertMusicLibrary = z.infer<typeof insertMusicLibrarySchema>;
export type BooksLibrary = typeof booksLibrary.$inferSelect;
export type InsertBooksLibrary = z.infer<typeof insertBooksLibrarySchema>;
export type QuranProgress = typeof quranProgress.$inferSelect;
export type InsertQuranProgress = z.infer<typeof insertQuranProgressSchema>;
export type Azkar = typeof azkar.$inferSelect;
export type InsertAzkar = z.infer<typeof insertAzkarSchema>;
export type PrayerTimes = typeof prayerTimes.$inferSelect;
export type InsertPrayerTimes = z.infer<typeof insertPrayerTimesSchema>;
