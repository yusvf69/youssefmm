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
} from "@shared/schema";
import { IStorage } from "./storage";
import fs from "fs";
import path from "path";

const dataPath = path.join(process.cwd(), ".local", "data.json");

interface DbData {
  users: User[];
  tasks: Task[];
  notes: Note[];
  transactions: Transaction[];
  budgets: Budget[];
  dailyPhotos: DailyPhoto[];
  moodRatings: MoodRating[];
  chatMessages: ChatMessage[];
  chatAttachments: ChatAttachment[];
  alarmNotifications: AlarmNotification[];
  userPreferences: UserPreference[];
  gamification: Gamification | null;
  folders: any[];
  musicLibrary: any[];
  booksLibrary: any[];
  quranProgress: any[];
  azkar: any[];
  prayerTimes: any[];
  idCounter: number;
}

export class FileStorage implements IStorage {
  private data: DbData = {
    users: [],
    tasks: [],
    notes: [],
    transactions: [],
    budgets: [],
    dailyPhotos: [],
    moodRatings: [],
    chatMessages: [],
    chatAttachments: [],
    alarmNotifications: [],
    userPreferences: [],
    gamification: null,
    folders: [],
    musicLibrary: [],
    booksLibrary: [],
    quranProgress: [],
    azkar: [],
    prayerTimes: [],
    idCounter: 0,
  };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(dataPath)) {
        const rawData = fs.readFileSync(dataPath, "utf-8");
        this.data = JSON.parse(rawData);
      }
    } catch (error) {
      console.error("Error loading data from file:", error);
    }
  }

  private save() {
    try {
      fs.writeFileSync(dataPath, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error("Error saving data to file:", error);
    }
  }

  private newId(): string {
    this.data.idCounter++;
    return this.data.idCounter.toString();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.data.users.find((u) => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.data.users.find((u) => u.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = { ...user, id: this.newId() };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  async getChatHistory(limit?: number): Promise<ChatMessage[]> {
    const sorted = [...this.data.chatMessages].sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
    const result = limit ? sorted.slice(-limit) : sorted;
    return result.map((m) => ({ ...m, timestamp: new Date(m.timestamp) }));
  }

  async addChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const newMsg: ChatMessage = {
      ...message,
      id: this.newId(),
      timestamp: new Date().toISOString(),
    };
    this.data.chatMessages.push(newMsg);
    this.save();
    return newMsg;
  }

  async clearChatHistory(): Promise<void> {
    this.data.chatMessages = [];
    this.save();
  }

  async addChatAttachment(
    attachment: InsertChatAttachment,
  ): Promise<ChatAttachment> {
    const newAttachment: ChatAttachment = {
      ...attachment,
      id: this.newId(),
      createdAt: new Date().toISOString(),
      extractedContent: null,
    };
    this.data.chatAttachments.push(newAttachment);
    this.save();
    return newAttachment;
  }

  async getChatAttachments(messageId: string): Promise<ChatAttachment[]> {
    return this.data.chatAttachments.filter((a) => a.messageId === messageId);
  }

  async getUserPreference(key: string): Promise<UserPreference | undefined> {
    return this.data.userPreferences.find((p) => p.key === key);
  }

  async setUserPreference(
    preference: InsertUserPreference,
  ): Promise<UserPreference> {
    const existing = this.data.userPreferences.find(
      (p) => p.key === preference.key,
    );
    if (existing) {
      existing.value = preference.value;
      existing.category = preference.category;
      existing.updatedAt = new Date().toISOString();
      this.save();
      return existing;
    } else {
      const newPref: UserPreference = {
        ...preference,
        id: this.newId(),
        updatedAt: new Date().toISOString(),
      };
      this.data.userPreferences.push(newPref);
      this.save();
      return newPref;
    }
  }

  async getAllUserPreferences(): Promise<UserPreference[]> {
    return [...this.data.userPreferences];
  }

  async getAllTasks(): Promise<Task[]> {
    return [...this.data.tasks].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  async createTask(task: InsertTask): Promise<Task> {
    const newTask: Task = {
      ...task,
      id: this.newId(),
      createdAt: new Date().toISOString(),
      completed: false,
      alarmEnabled: false,
    };
    this.data.tasks.push(newTask);
    this.save();
    return newTask;
  }

  async updateTask(
    id: string,
    task: Partial<InsertTask>,
  ): Promise<Task | undefined> {
    const existing = this.data.tasks.find((t) => t.id === id);
    if (existing) {
      Object.assign(existing, task);
      this.save();
      return existing;
    }
    return undefined;
  }

  async deleteTask(id: string): Promise<void> {
    this.data.tasks = this.data.tasks.filter((t) => t.id !== id);
    this.save();
  }

  async getAllNotes(): Promise<Note[]> {
    return [...this.data.notes].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  async createNote(note: InsertNote): Promise<Note> {
    const newNote: Note = {
      ...note,
      id: this.newId(),
      createdAt: new Date().toISOString(),
    };
    this.data.notes.push(newNote);
    this.save();
    return newNote;
  }

  async updateNote(
    id: string,
    note: Partial<InsertNote>,
  ): Promise<Note | undefined> {
    const existing = this.data.notes.find((n) => n.id === id);
    if (existing) {
      Object.assign(existing, note);
      this.save();
      return existing;
    }
    return undefined;
  }

  async deleteNote(id: string): Promise<void> {
    this.data.notes = this.data.notes.filter((n) => n.id !== id);
    this.save();
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return [...this.data.transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  async createTransaction(
    transaction: InsertTransaction,
  ): Promise<Transaction> {
    const newTransaction: Transaction = {
      ...transaction,
      id: this.newId(),
      date: new Date().toISOString(),
    };
    this.data.transactions.push(newTransaction);
    this.save();
    return newTransaction;
  }

  async deleteTransaction(id: string): Promise<void> {
    this.data.transactions = this.data.transactions.filter((t) => t.id !== id);
    this.save();
  }

  async getAllBudgets(): Promise<Budget[]> {
    return [...this.data.budgets];
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const newBudget: Budget = { ...budget, id: this.newId() };
    this.data.budgets.push(newBudget);
    this.save();
    return newBudget;
  }

  async updateBudget(
    id: string,
    budget: Partial<InsertBudget>,
  ): Promise<Budget | undefined> {
    const existing = this.data.budgets.find((b) => b.id === id);
    if (existing) {
      Object.assign(existing, budget);
      this.save();
      return existing;
    }
    return undefined;
  }

  async deleteBudget(id: string): Promise<void> {
    this.data.budgets = this.data.budgets.filter((b) => b.id !== id);
    this.save();
  }

  async getAllPhotos(): Promise<DailyPhoto[]> {
    return [...this.data.dailyPhotos].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  async createPhoto(photo: InsertDailyPhoto): Promise<DailyPhoto> {
    const newPhoto: DailyPhoto = {
      ...photo,
      id: this.newId(),
      createdAt: new Date().toISOString(),
      date: new Date().toISOString(),
    };
    this.data.dailyPhotos.push(newPhoto);
    this.save();
    return newPhoto;
  }

  async deletePhoto(id: string): Promise<void> {
    this.data.dailyPhotos = this.data.dailyPhotos.filter((p) => p.id !== id);
    this.save();
  }

  async getAllMoodRatings(): Promise<MoodRating[]> {
    return [...this.data.moodRatings].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  async createMoodRating(rating: InsertMoodRating): Promise<MoodRating> {
    const newRating: MoodRating = {
      ...rating,
      id: this.newId(),
      createdAt: new Date().toISOString(),
      date: new Date().toISOString(),
    };
    this.data.moodRatings.push(newRating);
    this.save();
    return newRating;
  }

  async createAlarmNotification(
    alarm: InsertAlarmNotification,
  ): Promise<AlarmNotification> {
    const newAlarm: AlarmNotification = {
      ...alarm,
      id: this.newId(),
      createdAt: new Date().toISOString(),
      triggered: false,
      dismissed: false,
    };
    this.data.alarmNotifications.push(newAlarm);
    this.save();
    return newAlarm;
  }

  async getTaskAlarms(taskId: string): Promise<AlarmNotification[]> {
    return this.data.alarmNotifications.filter((a) => a.taskId === taskId);
  }

  async getActiveAlarms(): Promise<AlarmNotification[]> {
    return [...this.data.alarmNotifications].sort(
      (a, b) =>
        new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime(),
    );
  }

  async getAlarmById(id: string): Promise<AlarmNotification | undefined> {
    return this.data.alarmNotifications.find((a) => a.id === id);
  }

  async updateAlarmNotification(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined> {
    const existing = this.data.alarmNotifications.find((a) => a.id === id);
    if (existing) {
      Object.assign(existing, alarm);
      this.save();
      return existing;
    }
    return undefined;
  }

  async updateAlarm(
    id: string,
    alarm: Partial<InsertAlarmNotification>,
  ): Promise<AlarmNotification | undefined> {
    return this.updateAlarmNotification(id, alarm);
  }

  async getGamificationState(): Promise<Gamification | undefined> {
    return this.data.gamification || undefined;
  }

  async updateGamificationState(
    state: Partial<Gamification>,
  ): Promise<Gamification | undefined> {
    if (!this.data.gamification) {
      this.data.gamification = {
        id: this.newId(),
        totalPoints: 0,
        level: 1,
        badges: [],
        pointsConfig: "",
      };
    }
    Object.assign(this.data.gamification, state);
    this.save();
    return this.data.gamification;
  }

  // Folders
  async getAllFolders(type?: string): Promise<any[]> {
    if (type) {
      return this.data.folders.filter((f: any) => f.type === type);
    }
    return this.data.folders;
  }

  async createFolder(folder: any): Promise<any> {
    const newFolder = {
      ...folder,
      id: this.newId(),
      userId: "default_user",
      createdAt: new Date().toISOString(),
    };
    this.data.folders.push(newFolder);
    this.save();
    return newFolder;
  }

  async deleteFolder(id: string): Promise<void> {
    this.data.folders = this.data.folders.filter((f: any) => f.id !== id);
    this.save();
  }

  // Music Library
  async getAllMusic(folderId?: string): Promise<any[]> {
    if (folderId) {
      return this.data.musicLibrary.filter((m: any) => m.folderId === folderId);
    }
    return this.data.musicLibrary;
  }

  async createMusic(music: any): Promise<any> {
    const newMusic = {
      ...music,
      id: this.newId(),
      userId: "default_user",
      createdAt: new Date().toISOString(),
    };
    this.data.musicLibrary.push(newMusic);
    this.save();
    return newMusic;
  }

  async deleteMusic(id: string): Promise<void> {
    this.data.musicLibrary = this.data.musicLibrary.filter((m: any) => m.id !== id);
    this.save();
  }

  // Books Library
  async getAllBooks(folderId?: string): Promise<any[]> {
    if (folderId) {
      return this.data.booksLibrary.filter((b: any) => b.folderId === folderId);
    }
    return this.data.booksLibrary;
  }

  async createBook(book: any): Promise<any> {
    const newBook = {
      ...book,
      id: this.newId(),
      userId: "default_user",
      currentPage: 0,
      createdAt: new Date().toISOString(),
    };
    this.data.booksLibrary.push(newBook);
    this.save();
    return newBook;
  }

  async deleteBook(id: string): Promise<void> {
    this.data.booksLibrary = this.data.booksLibrary.filter((b: any) => b.id !== id);
    this.save();
  }

  // Quran Progress
  async getAllQuranProgress(): Promise<any[]> {
    return this.data.quranProgress;
  }

  async createQuranProgress(progress: any): Promise<any> {
    const newProgress = {
      ...progress,
      id: this.newId(),
      userId: "default_user",
      status: progress.status || "pending",
      createdAt: new Date().toISOString(),
    };
    this.data.quranProgress.push(newProgress);
    this.save();
    return newProgress;
  }

  async updateQuranProgress(id: string, progress: any): Promise<any> {
    const existing = this.data.quranProgress.find((p: any) => p.id === id);
    if (existing) {
      Object.assign(existing, progress);
      this.save();
      return existing;
    }
    return undefined;
  }

  // Azkar
  async getAllAzkar(): Promise<any[]> {
    return this.data.azkar;
  }

  async createAzkar(azkar: any): Promise<any> {
    const newAzkar = {
      ...azkar,
      id: this.newId(),
      userId: "default_user",
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.data.azkar.push(newAzkar);
    this.save();
    return newAzkar;
  }

  async updateAzkar(id: string, azkar: any): Promise<any> {
    const existing = this.data.azkar.find((a: any) => a.id === id);
    if (existing) {
      Object.assign(existing, azkar);
      this.save();
      return existing;
    }
    return undefined;
  }

  // Prayer Times
  async getPrayerTimes(date: string): Promise<any | undefined> {
    return this.data.prayerTimes.find((pt: any) =>
      new Date(pt.date).toDateString() === new Date(date).toDateString()
    );
  }

  async savePrayerTimes(times: any): Promise<any> {
    const newTimes = {
      ...times,
      id: this.newId(),
      userId: "default_user",
      createdAt: new Date().toISOString(),
    };
    this.data.prayerTimes.push(newTimes);
    this.save();
    return newTimes;
  }
}
