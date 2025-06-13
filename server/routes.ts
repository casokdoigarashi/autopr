import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPressReleaseSchema, insertContactMessageSchema } from "@shared/schema";
import { GoogleGenerativeAI } from "@google/generative-ai";
import multer from "multer";
import path from "path";
import fs from "fs";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Security middleware configuration
const createRateLimit = (windowMs: number, max: number) => rateLimit({
  windowMs,
  max,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Data sanitization function
function sanitizeText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  // Remove potential XSS vectors
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .substring(0, 10000); // Limit length
}

// File cleanup function
function cleanupFile(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error cleaning up file:', error);
  }
}

// Enhanced security configuration for file uploads
const upload = multer({
  storage: multer.memoryStorage(), // Store in memory only, never on disk
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5, // Maximum 5 files per request
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf'];
    
    // Check MIME type
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
    }
    
    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('Invalid file extension.'));
    }
    
    // Sanitize filename to prevent path traversal
    file.originalname = path.basename(file.originalname);
    
    cb(null, true);
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }));
  
  app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? ['https://your-domain.com'] : true,
    credentials: true,
  }));

  // Rate limiting for different endpoints
  const generalRateLimit = createRateLimit(15 * 60 * 1000, 100); // 100 requests per 15 minutes
  const uploadRateLimit = createRateLimit(15 * 60 * 1000, 10); // 10 uploads per 15 minutes
  const aiRateLimit = createRateLimit(15 * 60 * 1000, 20); // 20 AI requests per 15 minutes

  app.use('/api', generalRateLimit);

  // Press release routes
  app.get("/api/press-releases", async (req, res) => {
    try {
      const pressReleases = await storage.getPressReleasesByUser(1);
      res.json(pressReleases);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error fetching press releases:', errorMessage);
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
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error creating press release:', errorMessage);
      res.status(400).json({ message: "Invalid press release data", error: errorMessage });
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
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error updating press release:', errorMessage);
      res.status(400).json({ message: "Invalid press release data", error: errorMessage });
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

  // AI content generation with security
  app.post("/api/ai/generate-content", aiRateLimit, async (req, res) => {
    try {
      const { title, company, field, currentValue } = req.body;
      
      // Sanitize input data
      const sanitizedTitle = sanitizeText(title);
      const sanitizedCompany = sanitizeText(company);
      const sanitizedField = sanitizeText(field);
      const sanitizedCurrentValue = sanitizeText(currentValue);
      
      if (!sanitizedTitle || !sanitizedCompany) {
        return res.status(400).json({ message: "Title and company are required" });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      let prompt = "";
      
      if (sanitizedField) {
        // 特定のフィールドの内容を生成
        switch (sanitizedField) {
          case "overview":
            prompt = `プレスリリースの概要を作成してください。
会社名：${sanitizedCompany}
タイトル：${sanitizedTitle}
現在の内容：${sanitizedCurrentValue || "なし"}

350-400文字程度で、製品・サービスの価値提案、ターゲットユーザー、主要機能・特徴を含む詳細で魅力的な概要を日本語で作成してください。読者の関心を引きつつ、具体的な情報を盛り込んでください。`;
            break;
          case "background":
            prompt = `プレスリリースの背景を作成してください。
会社名：${sanitizedCompany}
タイトル：${sanitizedTitle}
現在の内容：${sanitizedCurrentValue || "なし"}

この製品・サービスが開発された背景や市場の状況について、200-300文字程度で日本語で説明してください。`;
            break;
          case "productDetails":
            prompt = `製品・サービス詳細を作成してください。
会社名：${sanitizedCompany}
タイトル：${sanitizedTitle}
現在の内容：${sanitizedCurrentValue || "なし"}

製品・サービスの具体的な内容、技術仕様、機能、使用方法、導入効果について、280-300文字程度で日本語で詳しく説明してください。技術的な特徴や独自性も含めて具体的に記述してください。`;
            break;
          case "features":
            prompt = `特徴・強みを作成してください。
会社名：${sanitizedCompany}
タイトル：${sanitizedTitle}
現在の内容：${sanitizedCurrentValue || "なし"}

製品・サービスの主要な特徴や競合優位性について、箇条書きまたは段落形式で日本語で説明してください。`;
            break;
          default:
            prompt = `以下の項目について適切な内容を生成してください：
項目：${sanitizedField}
会社名：${sanitizedCompany}
タイトル：${sanitizedTitle}
現在の内容：${sanitizedCurrentValue || "なし"}

適切で具体的な内容を日本語で作成してください。`;
        }
      } else {
        // 全体のプレスリリース生成
        prompt = `あなたは日本のビジネス文書作成の専門家です。プロフェッショナルなプレスリリースを日本語で作成してください。適切な敬語と業界標準のフォーマットを使用してください。

会社名「${sanitizedCompany}」のプレスリリース「${sanitizedTitle}」について、詳細で魅力的な内容を生成してください。以下の構成で作成してください：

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
      
      const prompt = `あなたは世界一の編集・ライターです。情緒的でわかりやすくキャッチーで、ウェブやSNSで拡散されやすいタイトルや文章を書いてください。文字数の上限があるので、その上限以内、なるべく多くの文字数でまとめてください。

以下の文書を分析し、プレスリリース作成に必要な情報を抽出してください。
参考フォーマットに従った構造で情報を整理し、JSONフォーマットで回答してください。

文書内容：
${content}

以下のフィールドに該当する情報を抽出してください：
{
  "category": "製品・サービスの種別（新製品・新サービス、業務提携・協業など）",
  "title": "見出し（60文字程度のメインタイトル、感情的でキャッチー）",
  "subtitle": "サブタイトル（100文字程度の補足説明、感情的でキャッチー）",
  "company": "会社名",
  "department": "部署名",
  "representative": "代表者名",
  "companyAddress": "会社住所",
  "website": "ウェブサイトURL",
  "releaseDate": "リリース日（YYYY-MM-DD形式）",
  "productServiceName": "製品・サービス名",
  "overview": "summary（350-400文字程度の詳細な要約、情緒的でキャッチーな表現）",
  "background": "全体概要（200-300文字程度の詳細説明、情緒的でキャッチーな表現）",
  "targetUser": "ターゲット・市場について（150文字程度、情緒的でキャッチーな表現）",
  "features": "特徴について3つ（それぞれ100文字程度、配列形式、情緒的でキャッチーな表現）",
  "productDetails": "製品概要（280-300文字程度の詳細な説明、情緒的でキャッチーな表現）",
  "specifications": "仕様・スペック",
  "pricing": "価格設定",
  "salesChannel": "販売チャネル",
  "companyOverview": "会社概要（200文字程度、情緒的でキャッチーな表現）",
  "businessDescription": "ブランド説明（200文字程度、情緒的でキャッチーな表現）",
  "contactPerson": "お問い合わせ担当者",
  "contactDepartment": "お問い合わせ部署",
  "contactPhone": "お問い合わせ電話番号",
  "contactEmail": "お問い合わせメールアドレス",
  "contactAddress": "お問い合わせ住所"
}

該当する情報がない場合は空文字""にしてください。
特徴については配列形式で3つの要素を含めてください：["特徴1", "特徴2", "特徴3"]
文章は情緒的で、読者の感情に訴える表現を使い、SNSで拡散されやすいキャッチーな内容にしてください。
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
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('File upload failed:', errorMessage);
      res.status(500).json({ message: "File upload failed", error: errorMessage });
    }
  });

  // Contact form
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.status(201).json({ message: "お問い合わせを受け付けました。ありがとうございます。" });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Contact form error:', errorMessage);
      res.status(400).json({ message: "Invalid contact data", error: errorMessage });
    }
  });

  // Secure PDF text extraction endpoint
  app.post('/api/extract-pdf', uploadRateLimit, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Security: Process file from memory buffer only
      const fileBuffer = req.file.buffer;
      const sanitizedFilename = sanitizeText(req.file.originalname);
      
      console.log('Processing PDF file:', sanitizedFilename);

      // Convert buffer to base64 for AI processing
      const base64Data = fileBuffer.toString('base64');

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const result = await model.generateContent([
        {
          inlineData: {
            data: base64Data,
            mimeType: req.file.mimetype
          }
        },
        "このPDFファイルからテキストを抽出してください。元のテキスト内容をそのまま返してください。フォーマットや構造は保持せず、純粋なテキストのみを返してください。"
      ]);

      const extractedText = result.response.text();
      
      // Security: Clear sensitive data from memory
      req.file.buffer = Buffer.alloc(0);

      console.log('PDF text extraction completed');
      res.json({ text: sanitizeText(extractedText) });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('PDF extraction error:', errorMessage);
      
      // Security: Clear any remaining data from memory
      if (req.file && req.file.buffer) {
        req.file.buffer = Buffer.alloc(0);
      }
      
      res.status(500).json({ error: 'Failed to extract text from PDF' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
