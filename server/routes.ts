import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPressReleaseSchema, insertContactMessageSchema } from "@shared/schema";
import { GoogleGenerativeAI } from "@google/generative-ai";
import multer from "multer";
import path from "path";
import fs from "fs";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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
      const { title, company, field, currentValue } = req.body;
      
      if (!title || !company) {
        return res.status(400).json({ message: "Title and company are required" });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      let prompt = "";
      
      if (field) {
        // 特定のフィールドの内容を生成
        switch (field) {
          case "overview":
            prompt = `プレスリリースの概要を作成してください。
会社名：${company}
タイトル：${title}
現在の内容：${currentValue || "なし"}

150-200文字程度で、読者の関心を引く魅力的な概要を日本語で作成してください。`;
            break;
          case "background":
            prompt = `プレスリリースの背景を作成してください。
会社名：${company}
タイトル：${title}
現在の内容：${currentValue || "なし"}

この製品・サービスが開発された背景や市場の状況について、200-300文字程度で日本語で説明してください。`;
            break;
          case "productDetails":
            prompt = `製品・サービス詳細を作成してください。
会社名：${company}
タイトル：${title}
現在の内容：${currentValue || "なし"}

製品・サービスの具体的な内容や機能について、300-400文字程度で日本語で詳しく説明してください。`;
            break;
          case "features":
            prompt = `特徴・強みを作成してください。
会社名：${company}
タイトル：${title}
現在の内容：${currentValue || "なし"}

製品・サービスの主要な特徴や競合優位性について、箇条書きまたは段落形式で日本語で説明してください。`;
            break;
          default:
            prompt = `以下の項目について適切な内容を生成してください：
項目：${field}
会社名：${company}
タイトル：${title}
現在の内容：${currentValue || "なし"}

適切で具体的な内容を日本語で作成してください。`;
        }
      } else {
        // 全体のプレスリリース生成
        prompt = `あなたは日本のビジネス文書作成の専門家です。プロフェッショナルなプレスリリースを日本語で作成してください。適切な敬語と業界標準のフォーマットを使用してください。

会社名「${company}」のプレスリリース「${title}」について、詳細で魅力的な内容を生成してください。以下の構成で作成してください：

1. 見出し
2. 概要
3. 詳細説明
4. 特徴・メリット
5. 今後の展開
6. 会社について

ビジネス文書として適切で、読者の関心を引く内容にしてください。`;
      }

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const generatedContent = response.text();
      
      res.json({ content: generatedContent });
    } catch (error) {
      console.error("AI generation error:", error);
      res.status(500).json({ message: "Failed to generate content", error: (error as Error).message });
    }
  });

  // Document analysis API
  app.post("/api/ai/analyze-document", async (req, res) => {
    try {
      const { content } = req.body;
      
      if (!content) {
        return res.status(400).json({ message: "Document content is required" });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `以下の文書を分析し、プレスリリース作成に必要な情報を抽出してください。
JSONフォーマットで回答してください。

文書内容：
${content}

以下のフィールドに該当する情報を抽出してください：
{
  "title": "タイトル・見出し",
  "company": "会社名",
  "productServiceName": "製品・サービス名",
  "overview": "概要・要約",
  "background": "背景・開発理由",
  "productDetails": "製品・サービス詳細",
  "features": "特徴・強み",
  "specifications": "主な仕様",
  "pricing": "価格",
  "releaseSchedule": "リリース予定",
  "targetUser": "ターゲットユーザー"
}

該当する情報がない場合は空文字""にしてください。
JSONフォーマットのみで回答し、他の文章は含めないでください。`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const extractedData = response.text();
      
      try {
        // JSONパースを試行
        const cleanedData = extractedData.replace(/```json|```/g, '').trim();
        const parsedData = JSON.parse(cleanedData);
        res.json({ extractedData: parsedData });
      } catch (parseError) {
        // JSONパースに失敗した場合はエラーを返す
        console.error("JSON parse error:", parseError);
        res.status(500).json({ message: "Failed to parse extracted data" });
      }
    } catch (error) {
      console.error("Document analysis error:", error);
      res.status(500).json({ message: "Failed to analyze document", error: (error as Error).message });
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

  // PDF text extraction endpoint
  app.post('/api/extract-pdf', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const filePath = req.file.path;
      console.log('Processing PDF file:', req.file.originalname);

      // Use Gemini Vision API to extract text from PDF
      const fileData = fs.readFileSync(filePath);
      const base64Data = fileData.toString('base64');

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const result = await model.generateContent([
        {
          inlineData: {
            data: base64Data,
            mimeType: req.file.mimetype
          }
        },
        "このPDFファイルからテキストを抽出してください。元のテキスト内容をそのまま返してください。"
      ]);

      const extractedText = result.response.text();
      
      // Clean up uploaded file
      fs.unlinkSync(filePath);

      console.log('PDF text extraction completed');
      res.json({ text: extractedText });

    } catch (error) {
      console.error('PDF extraction error:', error);
      
      // Clean up file if it exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      res.status(500).json({ error: 'Failed to extract text from PDF' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
