import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertPressReleaseSchema,
  insertContactMessageSchema,
  insertNewsArticleSchema,
} from "@shared/schema";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import * as XLSX from "xlsx";
import mammoth from "mammoth";
import { generatePDF } from "./lib/pdf";
import { generateTextOutput } from "./lib/text-generator";
// PDF text extraction using dynamic import
async function loadPdfExtraction() {
  try {
    const module = await import("pdf-extraction");
    return module.extract || module.default.extract || module.default;
  } catch (error) {
    console.error("Failed to load pdf-extraction:", error);
    return null;
  }
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// PDF text extraction function using pdf-extraction
async function extractPdfText(pdfBuffer: Buffer): Promise<string> {
  try {
    // PDFファイルの基本情報を確認
    const isPdf =
      pdfBuffer.length > 4 &&
      pdfBuffer[0] === 0x25 &&
      pdfBuffer[1] === 0x50 &&
      pdfBuffer[2] === 0x44 &&
      pdfBuffer[3] === 0x46; // %PDF

    if (!isPdf) {
      throw new Error("Invalid PDF file format");
    }

    // pdf-extractionライブラリを動的に読み込んでテキストを抽出
    const extract = await loadPdfExtraction();

    if (!extract) {
      throw new Error("PDF extraction library not available");
    }

    const options = {
      normalizeWhitespace: false,
      disableCombineTextItems: false,
    };

    const data = await extract(pdfBuffer, options);

    if (data && data.text && data.text.trim().length > 0) {
      // 抽出されたテキストをクリーンアップ
      let cleanText = data.text
        .replace(/\s+/g, " ") // 複数の空白を1つに
        .replace(/\n\s*\n/g, "\n") // 複数の改行を1つに
        .trim();

      // テキストが十分な長さがある場合はそのまま返す
      if (cleanText.length > 50) {
        return cleanText;
      }
    }

    // テキスト抽出に失敗した場合のフォールバック
    const fileSize = pdfBuffer.length;
    const sizeKB = Math.round(fileSize / 1024);

    return `PDFファイルが正常に読み込まれました（${sizeKB}KB）

PDFからテキストを自動抽出中です。内容を確認して以下の項目に入力してください：

【基本情報】
- 会社名・組織名
- 製品・サービス名
- 発表日・リリース日

【内容詳細】  
- 概要・背景
- 主な特徴・機能
- ターゲットユーザー
- 価格・販売情報

【連絡先】
- 担当者名・部署
- 電話番号・メールアドレス

PDFの内容を参照しながら、各項目に適切な情報を入力してください。`;
  } catch (error) {
    console.error("PDF text extraction failed:", error);

    // エラー時のフォールバック
    const fileSize = pdfBuffer.length;
    const sizeKB = Math.round(fileSize / 1024);

    return `PDFファイル（${sizeKB}KB）を読み込みました。

PDFの内容を確認して、プレスリリースに必要な情報を手動で入力してください：

- 会社名・製品名
- 発表日・リリース日  
- 概要・特徴
- 価格・連絡先

各項目にPDFの内容を参照して入力してください。`;
  }
}

// Configure multer for file uploads
const upload = multer({
  // dest: "uploads/",
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/plain",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only JPEG, PNG, PDF, Word, Excel, and text files are allowed.",
        ),
      );
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Press release routes
  app.get("/api/press-releases", async (req, res) => {
    try {
      const pressReleases = await storage.getPressReleasesByUser(1);
      res.json(pressReleases);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error fetching press releases:", errorMessage);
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
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error creating press release:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid press release data", error: errorMessage });
    }
  });

  app.post(
    "/api/press-releases/pdf",
    upload.fields([
      { name: "images", maxCount: 9 },
      { name: "logo", maxCount: 1 },
    ]),
    async (req, res) => {
      if (!req.files) {
        res.status(400).json({ message: "ファイルは必須です" });
        return;
      }
      const files = req.files as {
        images?: Express.Multer.File[];
        logo?: Express.Multer.File[];
      };
      const logo = files?.logo?.[0];
      const images = files?.images || [];

      if (!logo) {
        res.status(400).json({ message: "ロゴ画像ファイルは必須です" });
        return;
      }
      if (!images || images.length === 0) {
        res.status(400).json({ message: "画像ファイルは必須です" });
        return;
      }

      try {
        const pdfSchema = z.object({
          background: z.string(),
          businessDescription: z.string(),
          company: z.string(),
          companyAddress: z.string().optional(),
          companyFax: z.string().optional(),
          companyOverview: z.string(),
          companyPhone: z.string().optional(),
          contactAddress: z.string(),
          contactDepartment: z.string(),
          contactEmail: z.string(),
          contactFax: z.string(),
          contactPerson: z.string(),
          contactPhone: z.string(),
          establishedDate: z.string(),
          features: z.string(),
          overview: z.string(),
          pricing: z.string().optional(),
          productDetails: z.string(),
          productServiceName: z.string().optional(),
          releaseDate: z.string().date(),
          releaseSchedule: z.string().optional(),
          representative: z.string().optional(),
          salesChannel: z.string().optional(),
          specifications: z.string(),
          targetUser: z.string(),
          title: z.string(),
          website: z.string().optional(),
        });

        const data = req.body?.data;
        if (!data) {
          return res.status(400).json({ message: "No data provided" });
        }

        let json = {};
        try {
          json = await JSON.parse(data);
        } catch (error) {
          console.error("Invalid JSON data:", error);
          return res.status(400).json({ message: "Invalid JSON data" });
        }

        const validatedData = pdfSchema.parse(json);

        console.log(
          "------------------- Generating PDF with data -------------------",
        );
        console.log(validatedData);
        console.log(
          "------------------------------------------------------------",
        );

        const file = await generatePDF({
          ...validatedData,
          images: images.map((img) => img.buffer),
          logo: logo.buffer,
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename=release.pdf`,
        );
        res.send(file);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        console.error("Error creating press release:", errorMessage);
        res.status(400).json({
          message: "Invalid press release data",
          error: errorMessage,
        });
      }
    },
  );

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
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error updating press release:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid press release data", error: errorMessage });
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
      const { title, company, field, currentValue, mediaType, category } =
        req.body;

      if (!title || !company) {
        return res
          .status(400)
          .json({ message: "Title and company are required" });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // 媒体別の文章スタイル指示を生成
      const getMediaStyleInstruction = (mediaType: string): string => {
        const styles = {
          TV: "視覚的で分かりやすい表現を使い、短い文章で構成し、エンターテイメント性を重視した親しみやすい文体で書いてください。専門用語は避け、一般視聴者に理解しやすい表現を心がけてください。",
          新聞: "事実を重視した客観的な文章で、5W1H（いつ、どこで、誰が、何を、なぜ、どのように）を明確にし、見出しを効果的に活用した正確で信頼性の高い文体で書いてください。",
          ラジオ:
            "聞き取りやすい文章構成で、音だけで理解できる表現を使い、重要なポイントの繰り返しを効果的に取り入れた、耳に残りやすい文体で書いてください。",
          雑誌: "詳細な説明と専門性の高い内容を含み、読者層に合わせた深掘りした情報を提供する文体で書いてください。背景情報や関連データも含めてください。",
          Web: "読みやすい構成でSEOを意識したキーワードを自然に含め、リンクやシェアされやすい構成を意識した、オンライン読者に適した文体で書いてください。",
          SNS: "短文でインパクトを重視し、ハッシュタグを効果的に活用し、シェアされやすい魅力的で拡散性の高い文体で書いてください。",
          ブログ:
            "親しみやすく個人的な視点を含めた文体で、読者との距離感を近くし、コメントや反応を促すような対話的な文体で書いてください。",
          業界誌:
            "専門用語を適切に使用し、業界関係者向けの詳細な技術情報や専門的な分析を含む、高度な専門性を持った文体で書いてください。",
          一般: "幅広い読者層に対応できるバランスの取れた標準的な文章スタイルで書いてください。",
        };
        return styles[mediaType] || styles["一般"];
      };

      const mediaStyleInstruction = mediaType
        ? getMediaStyleInstruction(mediaType)
        : "";

      let prompt = "";
      
      // ランダム性を追加するための要素
      const timestamp = new Date().getTime();
      const randomVariations = [
        "魅力的で読みやすい",
        "印象的で分かりやすい", 
        "興味深く詳細な",
        "説得力のある具体的な",
        "読者の心に響く"
      ];
      const randomVariation = randomVariations[Math.floor(Math.random() * randomVariations.length)];

      if (field) {
        // 特定のフィールドの内容を調整
        if (currentValue && currentValue.trim().length > 0) {
          // 既存の内容がある場合は調整・改善する
          switch (field) {
            case "overview":
              prompt = `以下の概要文章をより${randomVariation}内容に調整してください。（調整ID: ${timestamp}）
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}
現在の内容：${currentValue}

${mediaStyleInstruction}

以下の観点で内容を改善してください：
- より具体的で分かりやすい表現に変更
- 読者の興味を引く魅力的な表現を追加
- 文章の流れを自然で読みやすく調整
- 重要なポイントをより明確に強調

元の内容の意味は保持しつつ、350-400文字程度でより良い表現に調整してください。

重要：毎回異なる表現や視点を使用し、同じような文章にならないよう多様性を持たせてください。異なる表現方法、語彙、構成で調整してください。`;
              break;
            case "background":
              prompt = `以下の背景説明をより説得力があり分かりやすい内容に調整してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}
現在の内容：${currentValue}

${mediaStyleInstruction}

以下の観点で内容を改善してください：
- 市場の状況やニーズをより具体的に表現
- 開発の必然性を分かりやすく説明
- 読者が納得できる論理的な流れに調整

元の内容を基に、200-300文字程度でより説得力のある背景説明に調整してください。

重要：毎回異なる角度や表現を使用し、同じような文章にならないよう多様性を持たせてください。異なる視点、語彙、構成で調整してください。`;
              break;
            case "productDetails":
              prompt = `以下の製品・サービス詳細をより具体的で魅力的な内容に調整してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}
現在の内容：${currentValue}

${mediaStyleInstruction}

以下の観点で内容を改善してください：
- より具体的で詳細な説明を追加
- 技術的特徴をより分かりやすく表現
- 利用者にとってのメリットを明確化
- 他製品との差別化ポイントを強調

元の内容を基に、280-300文字程度でより魅力的で具体的な説明に調整してください。

重要：毎回異なる表現方法や強調ポイントを使用し、同じような文章にならないよう多様性を持たせてください。異なる語彙、構成、視点で調整してください。`;
              break;
            case "features":
              prompt = `以下の特徴・強みをより印象的で分かりやすい内容に調整してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}
現在の内容：${currentValue}

${mediaStyleInstruction}

以下の観点で内容を改善してください：
- 各特徴をより具体的で印象的に表現
- 利用者にとってのメリットを明確化
- 競合優位性をより強調
- 読者が覚えやすい魅力的な表現に変更

元の内容を基に、より魅力的で印象的な特徴説明に調整してください。

重要：毎回異なる表現や構成を使用し、同じような文章にならないよう多様性を持たせてください。異なる切り口、語彙、強調方法で調整してください。`;
              break;
            default:
              prompt = `以下の「${field}」の内容をより良い表現に調整してください：
会社名：${company}
タイトル：${title}
現在の内容：${currentValue}

元の内容の意味を保持しつつ、より分かりやすく魅力的な表現に調整してください。文章の流れを自然にし、読者にとって価値のある情報として伝わるよう改善してください。`;
          }
        } else {
          // 既存の内容がない場合は新規生成
          switch (field) {
            case "overview":
              prompt = `プレスリリースの概要を作成してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}

${mediaStyleInstruction}

350-400文字程度で、製品・サービスの価値提案、ターゲットユーザー、主要機能・特徴を含む詳細で魅力的な概要を日本語で作成してください。読者の関心を引きつつ、具体的な情報を盛り込んでください。`;
              break;
            case "background":
              prompt = `プレスリリースの背景を作成してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}

${mediaStyleInstruction}

この製品・サービスが開発された背景や市場の状況について、200-300文字程度で日本語で説明してください。`;
              break;
            case "productDetails":
              prompt = `製品・サービス詳細を作成してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}

${mediaStyleInstruction}

製品・サービスの具体的な内容、技術仕様、機能、使用方法、導入効果について、280-300文字程度で日本語で詳しく説明してください。技術的な特徴や独自性も含めて具体的に記述してください。`;
              break;
            case "features":
              prompt = `特徴・強みを作成してください。
会社名：${company}
タイトル：${title}
カテゴリ：${category || "一般"}
対象媒体：${mediaType || "一般"}

${mediaStyleInstruction}

製品・サービスの主要な特徴や競合優位性について、箇条書きまたは段落形式で日本語で説明してください。`;
              break;
            default:
              prompt = `以下の項目について適切な内容を生成してください：
項目：${field}
会社名：${company}
タイトル：${title}

適切で具体的な内容を日本語で作成してください。`;
          }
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
      res.status(500).json({
        message: "Failed to generate content",
        error: (error as Error).message,
      });
    }
  });

  // Genre conversion API
  app.post("/api/ai/convert-to-genre", async (req, res) => {
    try {
      const { originalContent, targetGenre, company, category, mediaType } =
        req.body;

      if (!originalContent || !targetGenre || !company) {
        return res.status(400).json({
          message: "Original content, target genre, and company are required",
        });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // ジャンル別最適化プロンプト
      const genrePrompts = {
        "ニュース・報道": `
速報性と信頼性を重視し、以下の要素を強調してください：
- ニュース価値と社会的影響度
- 客観的な事実と数値データ
- タイムリー性と緊急性
- 5W1Hの明確化
- 記者が取り上げたくなる角度`,

        "ビジネス・経済": `
ビジネス観点から以下を重視してください：
- 市場への影響とビジネスインパクト
- 収益性と投資価値
- 業界動向と競合分析
- 経済効果と雇用創出
- 株主・投資家にとっての価値`,

        "テクノロジー・IT": `
技術革新の観点から以下を強調してください：
- 技術的な革新性と先進性
- デジタル化・DXへの貢献
- AI・IoT・クラウド活用
- 未来性と可能性
- 開発者・エンジニアにとっての興味`,

        ライフスタイル: `
日常生活の向上という観点から以下を重視してください：
- 生活の質（QOL）向上
- 利便性と快適性
- トレンド性とおしゃれ感
- 時短・効率化効果
- SNS映えと話題性`,

        "ファッション・美容": `
ファッション・美容の観点から以下を強調してください：
- デザイン性とスタイリッシュさ
- トレンド感と流行性
- 美的価値と見た目の魅力
- 個性とself-expression
- インフルエンサーが注目する要素`,

        "グルメ・食品": `
食の観点から以下を重視してください：
- 味覚と食体験の魅力
- 健康性と栄養価値
- 話題性とSNS映え
- 食文化と地域性
- 食べたくなる・試したくなる要素`,

        "健康・医療": `
健康・医療の観点から以下を強調してください：
- 健康効果と医学的根拠
- 安全性と副作用の少なさ
- 予防・改善効果
- 科学的データと研究結果
- 医療従事者が推奨する理由`,

        "教育・学習": `
教育・学習の観点から以下を重視してください：
- 学習効果と教育価値
- スキル向上と能力開発
- 知識習得と理解促進
- 教育者・学習者にとってのメリット
- 人材育成への貢献`,

        エンターテイメント: `
エンターテイメントの観点から以下を強調してください：
- 楽しさと面白さ
- 体験価値とワクワク感
- 話題性とバズる要素
- 非日常感と特別感
- ファンが喜ぶポイント`,

        "スポーツ・フィットネス": `
スポーツ・フィットネスの観点から以下を重視してください：
- パフォーマンス向上効果
- 運動効果と体力向上
- 競技性とスポーツへの応用
- アスリート・愛好者にとっての価値
- 健康促進と体づくり`,

        "旅行・観光": `
旅行・観光の観点から以下を強調してください：
- 体験価値と思い出作り
- 非日常性と特別感
- 発見と冒険の要素
- 写真映えと記録性
- 旅行者が興味を持つポイント`,

        "アート・文化": `
アート・文化の観点から以下を重視してください：
- 芸術性と美的価値
- 文化的意義と歴史性
- 創造性と表現力
- アート愛好者が注目する要素
- 文化発信と社会への影響`,

        "家庭・育児": `
家庭・育児の観点から以下を強調してください：
- 家族の絆と幸せ
- 子育て支援と成長サポート
- 安心・安全性
- 親子関係の向上
- 家庭生活の充実`,

        "インテリア・住まい": `
インテリア・住まいの観点から以下を重視してください：
- 快適性と居住性
- デザイン性と美観
- 機能性と利便性
- 空間演出と雰囲気作り
- 住環境の向上`,

        "自動車・乗り物": `
自動車・乗り物の観点から以下を強調してください：
- 性能と機能性
- 安全性と信頼性
- 先進技術と革新性
- 運転体験と乗り心地
- カーライフの向上`,

        "ペット・動物": `
ペット・動物の観点から以下を重視してください：
- 動物愛護と福祉
- ペットとの絆と愛情
- 健康管理とケア
- 愛らしさと癒し効果
- ペット愛好者が喜ぶポイント`,

        "環境・サステナビリティ": `
環境・サステナビリティの観点から以下を強調してください：
- 環境配慮と地球への優しさ
- 持続可能性とSDGs貢献
- エコロジーと省エネ効果
- 社会責任と未来への責任
- 環境意識の高い人が支持する理由`,

        "金融・投資": `
金融・投資の観点から以下を重視してください：
- 資産価値と投資価値
- リターンと収益性
- リスク管理と安全性
- 将来性と成長可能性
- 投資家が注目する要素`,
      };

      const genreInstruction =
        genrePrompts[targetGenre] ||
        "ジャンルの特性に合わせて内容を最適化してください。";

      const prompt = `あなたは${targetGenre}分野の専門編集者です。既存のプレスリリース内容を${targetGenre}の読者・視聴者に最も響く形に変換してください。

元の内容：
タイトル: ${originalContent.title}
概要: ${originalContent.overview}
背景: ${originalContent.background}
詳細: ${originalContent.productDetails}
特徴: ${originalContent.features}
対象者: ${originalContent.targetUser}

会社名: ${company}
カテゴリ: ${category || "一般"}
媒体: ${mediaType || "一般"}

${genreInstruction}

以下の形式でJSONで回答してください：
{
  "title": "${targetGenre}向けに最適化されたタイトル（30文字以内、${targetGenre}で取り上げられやすい角度）",
  "overview": "${targetGenre}読者に響く概要（350-400文字、${targetGenre}の価値観に合わせた表現）",
  "background": "${targetGenre}の文脈で重要な背景説明（200-300文字）",
  "productDetails": "${targetGenre}読者が知りたい詳細情報（280-300文字）",
  "features": "${targetGenre}で評価される特徴・強み",
  "targetUser": "${targetGenre}の観点での対象ユーザー"
}

重要：既存の事実は保持しつつ、${targetGenre}で最も注目され、取り上げられやすい角度で内容を再構成してください。`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const generatedContent = response.text();

      try {
        // JSONレスポンスを解析
        const jsonMatch = generatedContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const convertedContent = JSON.parse(jsonMatch[0]);
          res.json({ convertedContent });
        } else {
          throw new Error("No JSON found in response");
        }
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        res.status(500).json({ message: "Failed to parse AI response" });
      }
    } catch (error) {
      console.error("Genre conversion error:", error);
      res.status(500).json({
        message: "Failed to convert to genre",
        error: (error as Error).message,
      });
    }
  });

  // Document analysis API
  app.post("/api/ai/analyze-document", async (req, res) => {
    try {
      const { content } = req.body;

      if (!content) {
        return res
          .status(400)
          .json({ message: "Document content is required" });
      }

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `あなたは世界一の編集・ライターです。情緒的でわかりやすくキャッチーで、ウェブやSNSで拡散されやすいタイトルや文章を書いてください。

以下の文書を分析し、プレスリリース作成に必要な情報を抽出してください。

文書内容：
${content}

以下のフィールドに該当する情報を抽出してください：
{
  "category": "製品・サービスの種別",
  "title": "見出し（60文字程度のメインタイトル）",
  "subtitle": "サブタイトル（100文字程度の補足説明）",
  "company": "会社名",
  "department": "部署名",
  "representative": "代表者名",
  "companyAddress": "会社住所",
  "website": "ウェブサイトURL",
  "releaseDate": "リリース日（YYYY-MM-DD形式）",
  "productServiceName": "製品・サービス名",
  "overview": "summary（350-400文字程度の詳細な要約）",
  "background": "全体概要（200-300文字程度の詳細説明）",
  "targetUser": "ターゲット・市場について（150文字程度）",
  "features": "特徴について3つ（300文字程度、配列ではなくて、文字列）",
  "productDetails": "製品概要（280-300文字程度の詳細な説明）",
  "specifications": "仕様・スペック",
  "pricing": "価格設定",
  "salesChannel": "販売チャネル",
  "companyOverview": "会社概要（200文字程度）",
  "businessDescription": "ブランド説明（200文字程度）",
  "contactPerson": "お問い合わせ担当者",
  "contactDepartment": "お問い合わせ部署",
  "contactPhone": "お問い合わせ電話番号",
  "contactEmail": "お問い合わせメールアドレス",
  "contactAddress": "お問い合わせ住所"
}

該当する情報がない場合は空文字""にしてください。
特徴については必ず配列形式で3つの要素を含めてください。
有効なJSONフォーマットでのみ回答してください。`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const extractedData = response.text();

      let cleanedData = "";
      try {
        // JSONパースを試行
        cleanedData = extractedData.replace(/```json|```/g, "").trim();

        // 末尾のカンマを削除
        cleanedData = cleanedData.replace(/,(\s*[}\]])/g, "$1");

        // 配列内の末尾カンマを削除
        cleanedData = cleanedData.replace(/,(\s*\])/g, "$1");

        // オブジェクト内の末尾カンマを削除
        cleanedData = cleanedData.replace(/,(\s*\})/g, "$1");

        console.log("Cleaned JSON data:", cleanedData);

        const parsedData = JSON.parse(cleanedData);
        res.json({ extractedData: parsedData });
      } catch (parseError) {
        // JSONパースに失敗した場合は詳細なエラーログを出力
        console.error("JSON parse error:", parseError);
        console.error("Original data:", extractedData);
        console.error("Cleaned data attempt:", cleanedData);

        // 基本的なフォールバック構造を返す
        const fallbackData = {
          category: "",
          title: "",
          subtitle: "",
          company: "",
          department: "",
          representative: "",
          companyAddress: "",
          website: "",
          releaseDate: "",
          productServiceName: "",
          overview: "",
          background: "",
          targetUser: "",
          features: "",
          productDetails: "",
          specifications: "",
          pricing: "",
          salesChannel: "",
          companyOverview: "",
          businessDescription: "",
          contactPerson: "",
          contactDepartment: "",
          contactPhone: "",
          contactEmail: "",
          contactAddress: "",
        };

        res.json({
          extractedData: fallbackData,
          warning:
            "JSON parsing failed, returning empty template. Please fill manually.",
          originalError: (parseError as Error).message,
        });
      }
    } catch (error) {
      console.error("Document analysis error:", error);
      res.status(500).json({
        message: "Failed to analyze document",
        error: (error as Error).message,
      });
    }
  });

  // Document extraction API - handles PDF, Word, Excel files
  app.post("/api/extract-document", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const file = req.file;
      let extractedText = "";

      try {
        switch (file.mimetype) {
          case "application/pdf":
            try {
              // PDF処理: PDFJSを使用したテキスト抽出
              // const pdfData = fs.readFileSync(file.path);
              const pdfData = file.buffer;
              const pdfText = await extractPdfText(pdfData);
              extractedText =
                pdfText ||
                `PDFファイル「${file.originalname}」を読み込みました。内容を手動で入力してください。`;
            } catch (pdfError) {
              console.error("PDF extraction error:", pdfError);
              extractedText = `PDFファイル「${file.originalname}」の処理でエラーが発生しました。手動で入力してください。`;
            }
            break;

          case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          case "application/msword":
            try {
              // Extract text from Word documents using mammoth
              const wordResult = await mammoth.extractRawText({
                // path: file.path,
                buffer: file.buffer,
              });
              extractedText = wordResult.value || "";
              if (extractedText.trim().length === 0) {
                extractedText = `Wordファイル「${file.originalname}」を読み込みました。内容を手動で入力してください。`;
              }
            } catch (wordError) {
              console.error("Word extraction error:", wordError);
              extractedText = `Wordファイル「${file.originalname}」の処理でエラーが発生しました。手動で入力してください。`;
            }
            break;

          case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
          case "application/vnd.ms-excel":
            try {
              // Extract text from Excel files using xlsx
              // const workbook = XLSX.readFile(file.path);
              const workbook = XLSX.read(file.buffer);
              let excelText = "";
              workbook.SheetNames.forEach((sheetName) => {
                const sheet = workbook.Sheets[sheetName];
                const sheetData = XLSX.utils.sheet_to_txt(sheet);
                if (sheetData && sheetData.trim().length > 0) {
                  excelText += `シート: ${sheetName}\n${sheetData}\n\n`;
                }
              });
              extractedText =
                excelText ||
                `Excelファイル「${file.originalname}」を読み込みました。内容を手動で入力してください。`;
            } catch (excelError) {
              console.error("Excel extraction error:", excelError);
              extractedText = `Excelファイル「${file.originalname}」の処理でエラーが発生しました。手動で入力してください。`;
            }
            break;

          case "text/plain":
            try {
              // Read plain text files
              // extractedText = fs.readFileSync(file.path, "utf-8");
              extractedText = file.buffer.toString("utf8");
              if (!extractedText || extractedText.trim().length === 0) {
                extractedText = `テキストファイル「${file.originalname}」を読み込みました。内容を手動で入力してください。`;
              }
            } catch (textError) {
              console.error("Text file read error:", textError);
              extractedText = `テa��ストファイル「${file.originalname}」の���み込みでエラーが発生しました。手動で入力してください。`;
            }
            break;

          default:
            throw new Error(`Unsupported file type: ${file.mimetype}`);
        }

        // Clean up uploaded file
        // fs.unlinkSync(file.path);

        if (!extractedText || extractedText.trim().length === 0) {
          throw new Error("No text could be extracted from the file");
        }

        res.json({ text: extractedText });
      } catch (extractionError) {
        // Clean up file on error
        // if (fs.existsSync(file.path)) {
        //   fs.unlinkSync(file.path);
        // }
        throw extractionError;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Document extraction failed:", errorMessage, error);
      res
        .status(500)
        .json({ message: "Document extraction failed", error: errorMessage });
    }
  });

  // File upload
  app.post("/api/upload", upload.array("files", 10), async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const files = req.files as Express.Multer.File[];
      const fileData = files.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
      }));

      res.json({ files: fileData });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("File upload failed:", errorMessage);
      res
        .status(500)
        .json({ message: "File upload failed", error: errorMessage });
    }
  });

  // Contact form
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.status(201).json({
        message: "お問い合わせを受け付けました。ありがとうございます。",
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Contact form error:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid contact data", error: errorMessage });
    }
  });

  // News article routes
  app.get("/api/news", async (req, res) => {
    try {
      const articles = await storage.getPublishedNewsArticles();
      res.json(articles);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error fetching news articles:", errorMessage);
      res.status(500).json({ message: "Failed to fetch news articles" });
    }
  });

  app.get("/api/news/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const article = await storage.getNewsArticleBySlug(slug);

      if (!article || article.status !== "published") {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json(article);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error fetching news article:", errorMessage);
      res.status(500).json({ message: "Failed to fetch news article" });
    }
  });

  // Admin news routes
  app.get("/api/admin/news", async (req, res) => {
    try {
      const articles = await storage.getNewsArticles();
      res.json(articles);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error fetching admin news articles:", errorMessage);
      res.status(500).json({ message: "Failed to fetch news articles" });
    }
  });

  app.post("/api/admin/news", async (req, res) => {
    try {
      const validatedData = insertNewsArticleSchema.parse(req.body);
      const article = await storage.createNewsArticle(validatedData);
      res.status(201).json(article);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error creating news article:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid news article data", error: errorMessage });
    }
  });

  app.put("/api/admin/news/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertNewsArticleSchema.partial().parse(req.body);
      const article = await storage.updateNewsArticle(id, validatedData);

      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json(article);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error updating news article:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid news article data", error: errorMessage });
    }
  });

  app.delete("/api/admin/news/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteNewsArticle(id);

      if (!success) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json({ message: "Article deleted successfully" });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error deleting news article:", errorMessage);
      res.status(500).json({ message: "Failed to delete news article" });
    }
  });

  // Seed sample news articles (development only)
  app.post("/api/admin/seed-news", async (req, res) => {
    try {
      const sampleArticles = [
        {
          title: "ジドリリ v2.0 リリース - AI機能が大幅強化",
          slug: "jidoriri-v2-release",
          excerpt:
            "新しいGemini AI統合により、プレスリリース生成の精度が向上し、より自然で魅力的な文章を作成できるようになりました。",
          content: `本日、プレスリリース自動生成ツール「ジドリリ」のメジャーアップデート版であるv2.0をリリースいたします。

主な新機能：
- Gemini AI統合による高精度な文章生成
- PDF文書からの自動データ抽出機能
- カテゴリ別動的フィールド生成
- セキュリティ機能の強化
- レスポンシブデザインの改善

このアップデートにより、ユーザーは従来の3倍の速度でプレスリリースを作成できるようになり、AI技術を活用してより魅力的で効果的な広報資料を生成することが可能になります。

今後も継続的な機能改善を行い、お客様のビジネス成長をサポートしてまいります。`,
          category: "release",
          status: "published",
        },
        {
          title: "メンテナンス完了のお知らせ",
          slug: "maintenance-complete",
          excerpt:
            "システムメンテナンスが正常に完了し、サービスが通常運用に戻りました。",
          content: `2025年6月16日 AM 6:00 - AM 7:00に実施いたしましたシステムメンテナンスが正常に完了いたしました。

メンテナンス内容：
- データベースの最適化
- セキュリティパッチの適用
- パフォーマンスの向上

現在、すべてのサービスが通常通りご利用いただけます。メンテナンス中はご不便をおかけいたしましたことを深くお詫び申し上げます。

今後ともジドリリをよろしくお願いいたします。`,
          category: "maintenance",
          status: "published",
        },
        {
          title: "新機能プレビュー：ニュース管理システム",
          slug: "news-management-preview",
          excerpt: "管理者向けニュース投稿機能のプレビューを開始いたします。",
          content: `ジドリリに新しく追加されるニュース管理システムのプレビューを開始いたします。

この機能により：
- リアルタイムでのニュース投稿
- カテゴリ別記事管理
- 下書き・公開ステータス管理
- SEO最適化されたURL構造

現在ベータ版として限定公開中です。正式リリースは来月を予定しております。`,
          category: "update",
          status: "draft",
        },
      ];

      const createdArticles = [];
      for (const article of sampleArticles) {
        const created = await storage.createNewsArticle(article);
        createdArticles.push(created);
      }

      res.json({
        message: `${createdArticles.length} sample articles created successfully`,
        articles: createdArticles,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error seeding news articles:", errorMessage);
      res.status(500).json({ message: "Failed to seed news articles" });
    }
  });

  // PDF text extraction endpoint
  app.post("/api/extract-pdf", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      console.log("Processing PDF file:", req.file.originalname);

      // Use Gemini Vision API to extract text from PDF
      const base64Data = file.buffer.toString("base64");

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const result = await model.generateContent([
        {
          inlineData: {
            data: base64Data,
            mimeType: req.file.mimetype,
          },
        },
        "このPDFファイルからテキストを抽出してください。元のテキスト内容をそのまま返してください。",
      ]);

      const extractedText = result.response.text();

      // Clean up uploaded file
      // fs.unlinkSync(filePath);

      console.log("PDF text extraction completed");
      res.json({ text: extractedText });
    } catch (error) {
      console.error("PDF extraction error:", error);

      // Clean up file if it exists
      // if (req.file && fs.existsSync(req.file.path)) {
      //   fs.unlinkSync(req.file.path);
      // }

      res.status(500).json({ error: "Failed to extract text from PDF" });
    }
  });

  // Contact form API
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);

      // Store the contact message
      const message = await storage.createContactMessage(validatedData);

      // Send email notification to info@a-ms2.com
      const emailContent = `
新しいお問い合わせが届きました。

【お問い合わせ内容】
お名前: ${validatedData.name}
メールアドレス: ${validatedData.email}
会社名: ${validatedData.company || "なし"}
電話番号: ${validatedData.phone || "なし"}
お問い合わせ種別: ${validatedData.inquiryType || "なし"}
件名: ${validatedData.subject || "なし"}

メッセージ:
${validatedData.message}

送信日時: ${new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
      `;

      console.log("Contact form submission:", {
        to: "info@a-ms2.com",
        from: validatedData.email,
        subject: `【ジドリリ】お問い合わせ: ${validatedData.subject || validatedData.name}様より`,
        content: emailContent,
      });

      res.status(201).json({
        message: "お問い合わせを受け付けました。ありがとうございます。",
        id: message.id,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error creating contact message:", errorMessage);
      res
        .status(400)
        .json({ message: "Invalid contact form data", error: errorMessage });
    }
  });

  // テキスト出力エンドポイント
  app.post("/api/press-releases/text", async (req, res) => {
    try {
      const textSchema = z.object({
        background: z.string(),
        businessDescription: z.string(),
        company: z.string(),
        companyAddress: z.string().optional(),
        companyFax: z.string().optional(),
        companyOverview: z.string(),
        companyPhone: z.string().optional(),
        contactAddress: z.string(),
        contactDepartment: z.string(),
        contactEmail: z.string(),
        contactFax: z.string(),
        contactPerson: z.string(),
        contactPhone: z.string(),
        establishedDate: z.string().optional(),
        features: z.string(),
        overview: z.string(),
        pricing: z.string().optional(),
        productDetails: z.string(),
        productServiceName: z.string().optional(),
        releaseDate: z.string(),
        releaseSchedule: z.string().optional(),
        representative: z.string().optional(),
        salesChannel: z.string().optional(),
        specifications: z.string().optional(),
        targetUser: z.string(),
        title: z.string(),
        website: z.string().optional(),
      });

      const validatedData = textSchema.parse(req.body);

      const textOutput = generateTextOutput(validatedData);

      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${encodeURIComponent(validatedData.title || "プレスリリース")}.txt"`,
      );
      res.send(textOutput);
    } catch (error) {
      console.error("Text generation error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      res.status(500).json({
        message: "テキスト生成に失敗しました",
        error: errorMessage,
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
