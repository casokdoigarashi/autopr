import { users, pressReleases, contactMessages, newsArticles, type User, type InsertUser, type PressRelease, type InsertPressRelease, type ContactMessage, type InsertContactMessage, type NewsArticle, type InsertNewsArticle } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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
      id,
      userId: insertPressRelease.userId ?? null,
      title: insertPressRelease.title,
      subtitle: insertPressRelease.subtitle ?? null,
      company: insertPressRelease.company,
      companyAddress: insertPressRelease.companyAddress ?? null,
      website: insertPressRelease.website ?? null,
      releaseDate: insertPressRelease.releaseDate ?? null,
      summary: insertPressRelease.summary ?? null,
      overview: insertPressRelease.overview ?? null,
      targetMarket: insertPressRelease.targetMarket ?? null,
      feature1: insertPressRelease.feature1 ?? null,
      feature2: insertPressRelease.feature2 ?? null,
      feature3: insertPressRelease.feature3 ?? null,
      productOverview: insertPressRelease.productOverview ?? null,
      brandDescription: insertPressRelease.brandDescription ?? null,
      companyDescription: insertPressRelease.companyDescription ?? null,
      contactPerson: insertPressRelease.contactPerson ?? null,
      contactAddress: insertPressRelease.contactAddress ?? null,
      contactPhone: insertPressRelease.contactPhone ?? null,
      contactEmail: insertPressRelease.contactEmail ?? null,
      logo: insertPressRelease.logo ?? null,
      images: insertPressRelease.images ? [...insertPressRelease.images] : null,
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
      images: updateData.images ? [...updateData.images] : existing.images,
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
      id,
      name: insertMessage.name,
      email: insertMessage.email,
      company: insertMessage.company ?? null,
      phone: insertMessage.phone ?? null,
      subject: insertMessage.subject,
      message: insertMessage.message,
      inquiryType: insertMessage.inquiryType ?? null,
      createdAt: new Date(),
    };
    this.contactMessages.set(id, message);
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return Array.from(this.contactMessages.values());
  }

  async getNewsArticles(): Promise<NewsArticle[]> {
    return await db.select().from(newsArticles).orderBy(desc(newsArticles.createdAt));
  }

  async getPublishedNewsArticles(): Promise<NewsArticle[]> {
    return await db.select().from(newsArticles)
      .where(eq(newsArticles.status, 'published'))
      .orderBy(desc(newsArticles.publishedAt));
  }

  async getNewsArticleBySlug(slug: string): Promise<NewsArticle | undefined> {
    const [article] = await db.select().from(newsArticles).where(eq(newsArticles.slug, slug));
    return article;
  }

  async getNewsArticle(id: number): Promise<NewsArticle | undefined> {
    const [article] = await db.select().from(newsArticles).where(eq(newsArticles.id, id));
    return article;
  }

  async createNewsArticle(insertArticle: InsertNewsArticle): Promise<NewsArticle> {
    const [article] = await db.insert(newsArticles).values({
      ...insertArticle,
      publishedAt: insertArticle.status === 'published' ? new Date() : null,
    }).returning();
    return article;
  }

  async updateNewsArticle(id: number, updateData: Partial<InsertNewsArticle>): Promise<NewsArticle | undefined> {
    const existing = await this.getNewsArticle(id);
    if (!existing) {
      return undefined;
    }

    const [updated] = await db.update(newsArticles)
      .set({
        ...updateData,
        updatedAt: new Date(),
        publishedAt: updateData.status === 'published' && existing.status !== 'published' 
          ? new Date() 
          : existing.publishedAt,
      })
      .where(eq(newsArticles.id, id))
      .returning();
    
    return updated;
  }

  async deleteNewsArticle(id: number): Promise<boolean> {
    const result = await db.delete(newsArticles).where(eq(newsArticles.id, id));
    return (result.rowCount || 0) > 0;
  }
}

export const storage = new MemStorage();
