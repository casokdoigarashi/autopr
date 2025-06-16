import { users, pressReleases, contactMessages, newsArticles, type User, type InsertUser, type PressRelease, type InsertPressRelease, type ContactMessage, type InsertContactMessage, type NewsArticle, type InsertNewsArticle } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getPressRelease(id: number): Promise<PressRelease | undefined>;
  getPressReleasesByUser(userId: number): Promise<PressRelease[]>;
  createPressRelease(pressRelease: InsertPressRelease): Promise<PressRelease>;
  updatePressRelease(id: number, pressRelease: Partial<InsertPressRelease>): Promise<PressRelease | undefined>;
  deletePressRelease(id: number): Promise<boolean>;
  
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  getNewsArticles(): Promise<NewsArticle[]>;
  getPublishedNewsArticles(): Promise<NewsArticle[]>;
  getNewsArticleBySlug(slug: string): Promise<NewsArticle | undefined>;
  getNewsArticle(id: number): Promise<NewsArticle | undefined>;
  createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle>;
  updateNewsArticle(id: number, article: Partial<InsertNewsArticle>): Promise<NewsArticle | undefined>;
  deleteNewsArticle(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private pressReleases: Map<number, PressRelease>;
  private contactMessages: Map<number, ContactMessage>;
  private newsArticles: Map<number, NewsArticle>;
  private currentUserId: number;
  private currentPressReleaseId: number;
  private currentContactMessageId: number;
  private currentNewsArticleId: number;

  constructor() {
    this.users = new Map();
    this.pressReleases = new Map();
    this.contactMessages = new Map();
    this.newsArticles = new Map();
    this.currentUserId = 1;
    this.currentPressReleaseId = 1;
    this.currentContactMessageId = 1;
    this.currentNewsArticleId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getPressRelease(id: number): Promise<PressRelease | undefined> {
    return this.pressReleases.get(id);
  }

  async getPressReleasesByUser(userId: number): Promise<PressRelease[]> {
    return Array.from(this.pressReleases.values()).filter(
      (pr) => pr.userId === userId,
    );
  }

  async createPressRelease(insertPressRelease: InsertPressRelease): Promise<PressRelease> {
    const id = this.currentPressReleaseId++;
    const now = new Date();
    const pressRelease: PressRelease = {
      ...insertPressRelease,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.pressReleases.set(id, pressRelease);
    return pressRelease;
  }

  async updatePressRelease(id: number, updateData: Partial<InsertPressRelease>): Promise<PressRelease | undefined> {
    const existing = this.pressReleases.get(id);
    if (!existing) return undefined;

    const updated: PressRelease = {
      ...existing,
      ...updateData,
      updatedAt: new Date(),
    };
    this.pressReleases.set(id, updated);
    return updated;
  }

  async deletePressRelease(id: number): Promise<boolean> {
    return this.pressReleases.delete(id);
  }

  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const id = this.currentContactMessageId++;
    const message: ContactMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.contactMessages.set(id, message);
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return Array.from(this.contactMessages.values());
  }

  async getNewsArticles(): Promise<NewsArticle[]> {
    return Array.from(this.newsArticles.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPublishedNewsArticles(): Promise<NewsArticle[]> {
    return Array.from(this.newsArticles.values())
      .filter(article => article.status === 'published')
      .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
  }

  async getNewsArticleBySlug(slug: string): Promise<NewsArticle | undefined> {
    return Array.from(this.newsArticles.values()).find(article => article.slug === slug);
  }

  async getNewsArticle(id: number): Promise<NewsArticle | undefined> {
    return this.newsArticles.get(id);
  }

  async createNewsArticle(insertArticle: InsertNewsArticle): Promise<NewsArticle> {
    const id = this.currentNewsArticleId++;
    const now = new Date();
    const article: NewsArticle = {
      ...insertArticle,
      id,
      createdAt: now,
      updatedAt: now,
      publishedAt: insertArticle.status === 'published' ? now : null,
    };
    this.newsArticles.set(id, article);
    return article;
  }

  async updateNewsArticle(id: number, updateData: Partial<InsertNewsArticle>): Promise<NewsArticle | undefined> {
    const existing = this.newsArticles.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: NewsArticle = {
      ...existing,
      ...updateData,
      updatedAt: new Date(),
      publishedAt: updateData.status === 'published' && existing.status !== 'published' 
        ? new Date() 
        : existing.publishedAt,
    };
    
    this.newsArticles.set(id, updated);
    return updated;
  }

  async deleteNewsArticle(id: number): Promise<boolean> {
    return this.newsArticles.delete(id);
  }
}

export const storage = new MemStorage();
