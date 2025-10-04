import {
  type User,
  type InsertUser,
  type ChatMessage,
  type InsertChatMessage,
  type UserPreference,
  type InsertUserPreference,
  type Task,
  type InsertTask,
  type Note,
  type InsertNote,
  type Transaction,
  type InsertTransaction,
  type DailyPhoto,
  type InsertDailyPhoto,
  type MoodRating,
  type InsertMoodRating,
  type Budget,
  type InsertBudget,
  type ChatAttachment,
  type InsertChatAttachment,
  type AlarmNotification,
  type InsertAlarmNotification,
  type Gamification,
  users,
  tasks,
  notes,
  transactions,
  budgets,
  dailyPhotos,
  moodRatings,
  chatMessages,
  chatAttachments,
  alarmNotifications,
  userPreferences,
  gamification,
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc } from "drizzle-orm";
import { FileStorage } from "./FileStorage";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Chat operations
  getChatHistory(limit?: number): Promise<ChatMessage[]>;
  addChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  clearChatHistory(): Promise<void>;
  addChatAttachment(attachment: InsertChatAttachment): Promise<ChatAttachment>;
  getChatAttachments(messageId: string): Promise<ChatAttachment[]>;

  // User preferences operations
  getUserPreference(key: string): Promise<UserPreference | undefined>;
  setUserPreference(preference: InsertUserPreference): Promise<UserPreference>;
  getAllUserPreferences(): Promise<UserPreference[]>;

  // Tasks operations
  getAllTasks(): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<void>;

  // Notes operations
  getAllNotes(): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, note: Partial<InsertNote>): Promise<Note | undefined>;
  deleteNote(id: string): Promise<void>;

  // Transactions operations
  getAllTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;

  // Budget operations
  getAllBudgets(): Promise<Budget[]>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(
    id: string,
    budget: Partial<InsertBudget>,
  ): Promise<Budget | undefined>;
  deleteBudget(id: string): Promise<void>;

  // Photos operations
  getAllPhotos(): Promise<DailyPhoto[]>;
  createPhoto(photo: InsertDailyPhoto): Promise<DailyPhoto>;
  deletePhoto(id: string): Promise<void>;

  // Mood ratings operations
  getAllMoodRatings(): Promise<MoodRating[]>;
  createMoodRating(rating: InsertMoodRating): Promise<MoodRating>;

  // Alarm notifications
  createAlarmNotification(
    alarm: InsertAlarmNotification,
  ): Promise<AlarmNotification>;
  getTaskAlarms(taskId: string): Promise<AlarmNotification[]>;
  getActiveAlarms(): Promise<AlarmNotification[]>;
  getAlarmById(id: string): Promise<AlarmNotification | undefined>;
  updateAlarmNotification(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined>;
  updateAlarm(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined>;

  // Gamification
  getGamificationState(): Promise<Gamification | undefined>;
  updateGamificationState(
    state: Partial<Gamification>,
  ): Promise<Gamification | undefined>;

  // Folders
  getAllFolders(type?: string): Promise<any[]>;
  createFolder(folder: any): Promise<any>;
  deleteFolder(id: string): Promise<void>;

  // Music Library
  getAllMusic(folderId?: string): Promise<any[]>;
  createMusic(music: any): Promise<any>;
  deleteMusic(id: string): Promise<void>;

  // Books Library
  getAllBooks(folderId?: string): Promise<any[]>;
  createBook(book: any): Promise<any>;
  deleteBook(id: string): Promise<void>;

  // Quran & Azkar
  getAllQuranProgress(): Promise<any[]>;
  createQuranProgress(progress: any): Promise<any>;
  updateQuranProgress(id: string, progress: any): Promise<any>;
  getAllAzkar(): Promise<any[]>;
  createAzkar(azkar: any): Promise<any>;
  updateAzkar(id: string, azkar: any): Promise<any>;
  getPrayerTimes(date: string): Promise<any | undefined>;
  savePrayerTimes(times: any): Promise<any>;
}

class PostgresStorage implements IStorage {
  private db;

  constructor(connectionString: string) {
    const sql = neon(connectionString);
    this.db = drizzle(sql);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getChatHistory(limit?: number): Promise<ChatMessage[]> {
    const query = this.db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.timestamp));
    const result = limit ? await query.limit(limit) : await query;
    return result.reverse();
  }

  async addChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const result = await this.db
      .insert(chatMessages)
      .values(message)
      .returning();
    return result[0];
  }

  async clearChatHistory(): Promise<void> {
    await this.db.delete(chatMessages);
  }

  async addChatAttachment(
    attachment: InsertChatAttachment,
  ): Promise<ChatAttachment> {
    const result = await this.db
      .insert(chatAttachments)
      .values(attachment)
      .returning();
    return result[0];
  }

  async getChatAttachments(messageId: string): Promise<ChatAttachment[]> {
    return await this.db
      .select()
      .from(chatAttachments)
      .where(eq(chatAttachments.messageId, messageId));
  }

  async getUserPreference(key: string): Promise<UserPreference | undefined> {
    const result = await this.db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.key, key));
    return result[0];
  }

  async setUserPreference(
    preference: InsertUserPreference,
  ): Promise<UserPreference> {
    const existing = await this.getUserPreference(preference.key);

    if (existing) {
      const result = await this.db
        .update(userPreferences)
        .set({ value: preference.value, category: preference.category })
        .where(eq(userPreferences.key, preference.key))
        .returning();
      return result[0];
    } else {
      const result = await this.db
        .insert(userPreferences)
        .values(preference)
        .returning();
      return result[0];
    }
  }

  async getAllUserPreferences(): Promise<UserPreference[]> {
    return await this.db.select().from(userPreferences);
  }

  async getAllTasks(): Promise<Task[]> {
    return await this.db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const result = await this.db.insert(tasks).values(task).returning();
    return result[0];
  }

  async updateTask(
    id: string,
    task: Partial<InsertTask>,
  ): Promise<Task | undefined> {
    const result = await this.db
      .update(tasks)
      .set(task)
      .where(eq(tasks.id, id))
      .returning();
    return result[0];
  }

  async deleteTask(id: string): Promise<void> {
    await this.db.delete(tasks).where(eq(tasks.id, id));
  }

  async getAllNotes(): Promise<Note[]> {
    return await this.db.select().from(notes).orderBy(desc(notes.createdAt));
  }

  async createNote(note: InsertNote): Promise<Note> {
    const result = await this.db.insert(notes).values(note).returning();
    return result[0];
  }

  async updateNote(
    id: string,
    note: Partial<InsertNote>,
  ): Promise<Note | undefined> {
    const result = await this.db
      .update(notes)
      .set(note)
      .where(eq(notes.id, id))
      .returning();
    return result[0];
  }

  async deleteNote(id: string): Promise<void> {
    await this.db.delete(notes).where(eq(notes.id, id));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await this.db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.date));
  }

  async createTransaction(
    transaction: InsertTransaction,
  ): Promise<Transaction> {
    const result = await this.db
      .insert(transactions)
      .values(transaction)
      .returning();
    return result[0];
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.db.delete(transactions).where(eq(transactions.id, id));
  }

  async getAllBudgets(): Promise<Budget[]> {
    return await this.db.select().from(budgets);
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const result = await this.db.insert(budgets).values(budget).returning();
    return result[0];
  }

  async updateBudget(
    id: string,
    budget: Partial<InsertBudget>,
  ): Promise<Budget | undefined> {
    const result = await this.db
      .update(budgets)
      .set(budget)
      .where(eq(budgets.id, id))
      .returning();
    return result[0];
  }

  async deleteBudget(id: string): Promise<void> {
    await this.db.delete(budgets).where(eq(budgets.id, id));
  }

  async getAllPhotos(): Promise<DailyPhoto[]> {
    return await this.db
      .select()
      .from(dailyPhotos)
      .orderBy(desc(dailyPhotos.date));
  }

  async createPhoto(photo: InsertDailyPhoto): Promise<DailyPhoto> {
    const result = await this.db.insert(dailyPhotos).values(photo).returning();
    return result[0];
  }

  async deletePhoto(id: string): Promise<void> {
    await this.db.delete(dailyPhotos).where(eq(dailyPhotos.id, id));
  }

  async getAllMoodRatings(): Promise<MoodRating[]> {
    return await this.db
      .select()
      .from(moodRatings)
      .orderBy(desc(moodRatings.date));
  }

  async createMoodRating(rating: InsertMoodRating): Promise<MoodRating> {
    const result = await this.db.insert(moodRatings).values(rating).returning();
    return result[0];
  }

  async createAlarmNotification(
    alarm: InsertAlarmNotification,
  ): Promise<AlarmNotification> {
    const result = await this.db
      .insert(alarmNotifications)
      .values(alarm)
      .returning();
    return result[0];
  }

  async getTaskAlarms(taskId: string): Promise<AlarmNotification[]> {
    return await this.db
      .select()
      .from(alarmNotifications)
      .where(eq(alarmNotifications.taskId, taskId));
  }

  async updateAlarmNotification(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined> {
    const result = await this.db
      .update(alarmNotifications)
      .set(alarm)
      .where(eq(alarmNotifications.id, id))
      .returning();
    return result[0];
  }

  async getActiveAlarms(): Promise<AlarmNotification[]> {
    return await this.db
      .select()
      .from(alarmNotifications)
      .orderBy(desc(alarmNotifications.scheduledTime));
  }

  async getAlarmById(id: string): Promise<AlarmNotification | undefined> {
    const result = await this.db
      .select()
      .from(alarmNotifications)
      .where(eq(alarmNotifications.id, id));
    return result[0];
  }

  async updateAlarm(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined> {
    const result = await this.db
      .update(alarmNotifications)
      .set(alarm)
      .where(eq(alarmNotifications.id, id))
      .returning();
    return result[0];
  }

  async getGamificationState(): Promise<Gamification | undefined> {
    const result = await this.db.select().from(gamification);
    return result[0];
  }

  async updateGamificationState(
    state: Partial<Gamification>,
  ): Promise<Gamification | undefined> {
    const existing = await this.getGamificationState();
    if (existing) {
      const result = await this.db
        .update(gamification)
        .set(state)
        .where(eq(gamification.id, existing.id))
        .returning();
      return result[0];
    } else {
      const result = await this.db
        .insert(gamification)
        .values({ totalPoints: 0, level: 1, badges: [], pointsConfig: "" })
        .returning();
      return result[0];
    }
  }
}

let storage: IStorage;

// Always use FileStorage for now (no database required)
console.log("Using local file for storage.");
storage = new FileStorage();

export { storage };
