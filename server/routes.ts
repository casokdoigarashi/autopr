import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPressReleaseSchema, insertContactMessageSchema } from "@shared/schema";
import OpenAI from "openai";
import multer from "multer";
import path from "path";
import fs from "fs";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Press release routes
  app.get("/api/press-releases", async (req, res) => {
    try {
      // For demo purposes, we'll return all press releases
      // In production, this should be filtered by user
      const pressReleases = await storage.getPressReleasesByUser(1); // Mock user ID
      res.json(pressReleases);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch press releases" });
    }
  });

  app.post("/api/press-releases", async (req, res) => {
    try {
      const validatedData = insertPressReleaseSchema.parse(req.body);
      const pressRelease = await storage.createPressRelease({
        ...validatedData,
        userId: 1, // Mock user ID
      });
      res.status(201).json(pressRelease);
    } catch (error) {
      res.status(400).json({ message: "Invalid press release data", error: error.message });
    }
  });

  app.get("/api/press-releases/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pressRelease = await storage.getPressRelease(id);
      if (!pressRelease) {
        return res.status(404).json({ message: "Press release not found" });
      }
      res.json(pressRelease);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch press release" });
    }
  });

  app.put("/api/press-releases/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertPressReleaseSchema.partial().parse(req.body);
      const pressRelease = await storage.updatePressRelease(id, validatedData);
      if (!pressRelease) {
        return res.status(404).json({ message: "Press release not found" });
      }
      res.json(pressRelease);
    } catch (error) {
      res.status(400).json({ message: "Invalid press release data", error: error.message });
    }
  });

  app.delete("/api/press-releases/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deletePressRelease(id);
      if (!success) {
        return res.status(404).json({ message: "Press release not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete press release" });
    }
  });

  // AI content generation
  app.post("/api/ai/generate-content", async (req, res) => {
    try {
      const { title, company } = req.body;
      
      if (!title || !company) {
        return res.status(400).json({ message: "Title and company are required" });
      }

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "あなたは日本のビジネス文書作成の専門家です。プロフェッショナルなプレスリリースを日本語で作成してください。適切な敬語と業界標準のフォーマットを使用してください。"
          },
          {
            role: "user",
            content: `会社名「${company}」のプレスリリース「${title}」について、詳細で魅力的な内容を生成してください。以下の構成で作成してください：
            
            1. 見出し
            2. 概要
            3. 詳細説明
            4. 特徴・メリット
            5. 今後の展開
            6. 会社について
            
            ビジネス文書として適切で、読者の関心を引く内容にしてください。`
          }
        ],
      });

      const generatedContent = response.choices[0].message.content;
      res.json({ content: generatedContent });
    } catch (error) {
      console.error("AI generation error:", error);
      res.status(500).json({ message: "Failed to generate content", error: error.message });
    }
  });

  // File upload
  app.post("/api/upload", upload.array("files", 10), async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const files = req.files as Express.Multer.File[];
      const fileData = files.map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      }));

      res.json({ files: fileData });
    } catch (error) {
      res.status(500).json({ message: "File upload failed", error: error.message });
    }
  });

  // Contact form
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.status(201).json({ message: "お問い合わせを受け付けました。ありがとうございます。" });
    } catch (error) {
      res.status(400).json({ message: "Invalid contact data", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
