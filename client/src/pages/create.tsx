import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";
import { generateAIContent } from "@/lib/ai-service";
import { apiRequest } from "@/lib/queryClient";
import { Edit, Save, Eye, FileText, Upload, Sparkles, Loader2, X, Image as ImageIcon, FileUp, Download, Type } from "lucide-react";

interface FormData {
  category: string;
  title: string;
  subtitle: string;
  company: string;
  department: string;
  representative: string;
  companyAddress: string;
  website: string;
  releaseDate: string;
  productServiceName: string;
  overview: string;
  targetUser: string;
  marketSize: string;
  releaseSchedule: string;
  salesChannel: string;
  pricing: string;
  background: string;
  productDetails: string;
  features: string;
  useCases: string;
  competitiveAdvantage: string;
  futureExpansion: string;
  specifications: string;
  technicalElements: string;
  productPricing: string;
  bundledItems: string;
  salesChannels: string;
  campaigns: string;
  companyOverview: string;
  businessDescription: string;
  establishedDate: string;
  capital: string;
  employees: string;
  mainBusiness: string;
  contactPerson: string;
  contactDepartment: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  logo: File | null;
  images: File[];
  sourceDocument: File | null;
  // イベント用フィールド
  eventLocation: string;
  eventStartDate: string;
  eventEndDate: string;
  eventTime: string;
  eventCapacity: string;
  eventRegistration: string;
  eventFormat: string;
  // サービス用フィールド
  serviceType: string;
  serviceScope: string;
  availabilityArea: string;
  // プロダクト用フィールド
  modelNumber: string;
  dimensions: string;
  weight: string;
  warranty: string;
  // 企業発表用フィールド
  announcementType: string;
  effectiveDate: string;
  stakeholderImpact: string;
  // イベント・キャンペーン用追加フィールド
  eventHighlights: string;
  eventBenefits: string;
  eventOrganizers: string;
  eventSponsors: string;
  eventParticipationMethod: string;
  eventCost: string;
  // 媒体別文章スタイル
  mediaType: string;
  // ジャンル変換機能
  targetGenre: string;
}

// カテゴリごとのフィールド定義
const categoryFields = {
  "新製品": [
    "productServiceName", "overview", "targetUser", "background", "productDetails", 
    "features", "specifications", "pricing", "salesChannel", "releaseSchedule",
    "competitiveAdvantage", "useCases"
  ],
  "新サービス": [
    "productServiceName", "overview", "targetUser", "background", "productDetails", 
    "features", "serviceType", "serviceScope", "availabilityArea", "pricing",
    "competitiveAdvantage", "useCases"
  ],
  "業務提携": [
    "overview", "background", "targetUser", "productDetails", "features", 
    "effectiveDate", "stakeholderImpact", "futureExpansion"
  ],
  "人事": [
    "overview", "background", "productDetails", "effectiveDate", 
    "stakeholderImpact", "targetUser"
  ],
  "決算": [
    "overview", "background", "productDetails", "effectiveDate", 
    "stakeholderImpact", "targetUser", "features"
  ],
  "イベント・キャンペーン": [
    "overview", "eventHighlights", "eventBenefits", "eventOrganizers", "eventSponsors",
    "eventLocation", "eventStartDate", "eventEndDate", "eventTime", "eventCapacity", 
    "eventRegistration", "eventFormat", "eventParticipationMethod", "eventCost", 
    "targetUser", "background"
  ],
  "調査・レポート": [
    "overview", "background", "targetUser", "productDetails", "features",
    "specifications", "futureExpansion"
  ],
  "その他": [
    "overview", "background", "productDetails", "targetUser", "features"
  ]
};

export default function CreatePage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<FormData>({
    category: "",
    title: "",
    subtitle: "",
    company: "",
    department: "",
    representative: "",
    companyAddress: "",
    website: "",
    releaseDate: new Date().toISOString().split('T')[0],
    productServiceName: "",
    overview: "",
    targetUser: "",
    marketSize: "",
    releaseSchedule: "",
    salesChannel: "",
    pricing: "",
    background: "",
    productDetails: "",
    features: "",
    useCases: "",
    competitiveAdvantage: "",
    futureExpansion: "",
    specifications: "",
    technicalElements: "",
    productPricing: "",
    bundledItems: "",
    salesChannels: "",
    campaigns: "",
    companyOverview: "",
    businessDescription: "",
    establishedDate: "",
    capital: "",
    employees: "",
    mainBusiness: "",
    contactPerson: "",
    contactDepartment: "",
    contactPhone: "",
    contactEmail: "",
    contactAddress: "",
    logo: null,
    images: [],
    sourceDocument: null,
    // イベント用フィールド
    eventLocation: "",
    eventStartDate: "",
    eventEndDate: "",
    eventTime: "",
    eventCapacity: "",
    eventRegistration: "",
    eventFormat: "",
    // サービス用フィールド
    serviceType: "",
    serviceScope: "",
    availabilityArea: "",
    // プロダクト用フィールド
    modelNumber: "",
    dimensions: "",
    weight: "",
    warranty: "",
    // 企業発表用フィールド
    announcementType: "",
    effectiveDate: "",
    stakeholderImpact: "",
    // イベント・キャンペーン用追加フィールド
    eventHighlights: "",
    eventBenefits: "",
    eventOrganizers: "",
    eventSponsors: "",
    eventParticipationMethod: "",
    eventCost: "",
    mediaType: "",
    targetGenre: "",
  });

  const [extracting, setExtracting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [generatingField, setGeneratingField] = useState<string | null>(null);
  const [layoutSettings, setLayoutSettings] = useState({
    compactColorLayout: true,
    extraSpacing: true,
    preventOverlap: true
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sourceDocumentInputRef = useRef<HTMLInputElement>(null);

  // カテゴリー別のフィールドテンプレート
  const getCategoryTemplates = (category: string) => {
    const templates = {
      "新製品": {
        overview: "革新的な新製品の誕生により、業界に新たな価値を提供します。最先端技術を活用した当製品は、従来の課題を解決し、ユーザーの生活をより豊かにします。",
        productDetails: "高品質な素材と独自の技術により開発された製品は、優れた機能性と使いやすさを両立。厳格な品質管理のもとで製造され、長期間の使用に耐える耐久性を実現しています。",
        background: "市場調査により明らかになったユーザーニーズに応え、3年間の開発期間を経て完成した革新的な製品です。従来製品の課題を根本的に解決する新技術を搭載しています。",
        targetUser: "20代から50代の品質志向の高いユーザー層をメインターゲットとし、特に利便性と機能性を重視する方々に最適な製品です。",
        features: "①革新的な新技術により従来比30%の性能向上を実現 ②直感的な操作性で初心者でも簡単に使用可能 ③環境に配慮した持続可能な素材を使用"
      },
      "新サービス": {
        overview: "お客様のニーズに応える新しいサービスの提供により、より便利で快適な生活をサポートします。デジタル技術を活用した革新的なソリューションで、新たな価値体験をお届けします。",
        productDetails: "24時間365日利用可能なオンラインプラットフォームを通じて、パーソナライズされたサービスを提供。AIによる最適化機能により、一人ひとりに合わせたカスタマイズが可能です。",
        background: "変化する社会情勢とライフスタイルの多様化に対応するため、お客様の声を反映した新サービスを開発。より身近で使いやすいサービスの実現を目指しました。",
        targetUser: "デジタルネイティブ世代を中心に、効率性と利便性を求める幅広い年齢層のお客様に向けたサービスです。",
        features: "①スマートフォンアプリで簡単アクセス ②AI技術による個別最適化 ③リアルタイムサポート体制"
      },
      "業務提携": {
        overview: "両社の強みを活かした戦略的パートナーシップにより、お客様により良いサービスと価値を提供いたします。相互の技術とノウハウを結集し、新たなビジネス領域での成長を目指します。",
        productDetails: "提携により実現する新しいソリューションは、両社の専門性を融合した画期的なサービスです。お客様のビジネス課題解決に向けて、より包括的なサポートを提供します。",
        background: "急速に変化する市場環境において、単独では対応困難な課題に対し、両社が連携することでより強固なソリューション提供体制を構築いたします。",
        targetUser: "企業のDX推進担当者、経営層、および効率的なビジネスソリューションを求める法人のお客様",
        features: "①両社の技術・ノウハウの相互活用 ②ワンストップでの包括的サービス提供 ③新市場開拓による事業拡大"
      },
      "人事": {
        overview: "組織の成長と発展を支える重要な人事施策を発表いたします。優秀な人材の確保と社員のキャリア発展を通じて、企業価値の向上と持続的な成長を実現してまいります。",
        productDetails: "新しい人事制度により、社員一人ひとりの能力を最大限に発揮できる環境を整備。多様な働き方に対応し、ワークライフバランスの向上を図ります。",
        background: "変化する働き方への対応と優秀な人材の確保・定着を目的とし、従来の人事制度を大幅に見直しました。社員の声を反映した制度設計により、働きがいのある職場環境を構築します。",
        targetUser: "現在の社員および今後入社予定の方々、求職者の皆様",
        features: "①柔軟な勤務制度の導入 ②キャリア開発支援の充実 ③評価制度の透明性向上"
      },
      "決算": {
        overview: "当期の業績結果をご報告いたします。着実な事業成長により売上・利益ともに順調に推移し、株主の皆様への還元と将来への投資を両立した経営を実現いたしました。",
        productDetails: "主力事業の好調な推移に加え、新規事業への投資が奏功し、収益基盤のさらなる強化を実現。効率的な経営により、持続的な成長基盤を構築しています。",
        background: "市場環境の変化に柔軟に対応しながら、中長期的な成長戦略に基づいた事業運営を継続。ステークホルダーの皆様への価値提供を最優先に取り組んでまいりました。",
        targetUser: "株主・投資家の皆様、お取引先企業、従業員および関係者の皆様",
        features: "①前年同期比での増収増益達成 ②新規事業の収益化進展 ③財務基盤の更なる安定化"
      },
      "イベント・キャンペーン": {
        overview: "お客様への感謝の気持ちを込めた特別企画を開催いたします。魅力的な内容と特典をご用意し、多くの皆様にお楽しみいただけるイベントとなっております。",
        productDetails: "期間限定の特別価格や限定商品の販売、体験型イベントなど、盛りだくさんの内容でお客様をお迎えします。オンライン・オフライン両方でご参加いただけます。",
        background: "日頃のご愛顧に感謝し、より多くのお客様に当社の製品・サービスを知っていただく機会として企画いたしました。お客様との絆を深める大切な機会と考えております。",
        targetUser: "既存のお客様および新規のお客様、ブランドに興味をお持ちの幅広い層の皆様",
        features: "①期間限定の特別オファー ②参加型体験イベントの開催 ③オンライン・オフライン連動企画"
      },
      "調査・レポート": {
        overview: "業界動向に関する独自調査の結果を発表いたします。市場の現状分析と将来予測により、業界関係者の皆様の事業戦略立案に有益な情報を提供いたします。",
        productDetails: "全国1,000名を対象とした大規模調査により得られたデータを詳細に分析。統計的な裏付けのある信頼性の高い調査結果を、分かりやすいレポート形式でまとめました。",
        background: "急速に変化する市場環境において、正確な現状把握と将来予測の重要性が高まっていることを受け、当社独自の調査・分析を実施いたしました。",
        targetUser: "業界関係者、研究機関、メディア関係者、政策立案者など",
        features: "①大規模サンプルによる信頼性の高いデータ ②専門家による詳細な分析 ③将来トレンドの予測"
      },
      "その他": {
        overview: "重要なお知らせをご報告いたします。ステークホルダーの皆様にとって価値のある情報を、透明性を持ってお伝えし、今後とも信頼関係の構築に努めてまいります。",
        productDetails: "詳細な情報と背景をわかりやすく説明し、関係者の皆様にご理解いただけるよう配慮いたします。必要に応じて追加の説明や質疑応答の機会も設けさせていただきます。",
        background: "適切なタイミングでの情報開示により、透明性の高い経営を実践し、ステークホルダーの皆様との信頼関係をより一層深めることを目的としております。",
        targetUser: "関係者の皆様、お客様、パートナー企業、および一般の皆様",
        features: "①タイムリーな情報提供 ②透明性の高いコミュニケーション ③継続的なフォローアップ体制"
      }
    };
    
    return templates[category as keyof typeof templates] || templates["その他"];
  };

  const aiGenerationMutation = useMutation({
    mutationFn: generateAIContent,
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, ...data }));
      toast({
        title: "AI生成完了",
        description: "プレスリリースの内容を自動生成しました。",
      });
    },
    onError: () => {
      toast({
        title: "AI生成エラー",
        description: "コンテンツの生成に失敗しました。",
        variant: "destructive",
      });
    }
  });

  const generateFieldContent = async (fieldName: string) => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "タイトルと会社名を入力してください。",
        variant: "destructive",
      });
      return;
    }

    setGeneratingField(fieldName);
    try {
      const response = await apiRequest('POST', '/api/ai/generate-content', {
        title: formData.title,
        company: formData.company,
        field: fieldName,
        currentValue: formData[fieldName as keyof FormData],
        mediaType: formData.mediaType,
        category: formData.category
      });
      
      const result = await response.json();
      if (result.content) {
        setFormData(prev => ({ ...prev, [fieldName]: result.content }));
        toast({
          title: "AI生成完了",
          description: `${fieldName}の内容を生成しました。`,
        });
      }
    } catch (error) {
      console.error('Field generation error:', error);
      toast({
        title: "生成エラー",
        description: "AI生成に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    } finally {
      setGeneratingField(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const generatePDFOutput = async () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "必須項目を入力してください。",
        variant: "destructive",
      });
      return;
    }

    try {
      await generatePDF(formData);
      toast({
        title: "PDF生成完了",
        description: "プレスリリースのPDFを生成しました。",
      });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: "PDF生成エラー",
        description: "PDFの生成に失敗しました。",
        variant: "destructive",
      });
    }
  };

  const generateDocumentOutput = async () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "必須項目を入力してください。",
        variant: "destructive",
      });
      return;
    }

    try {
      const logoBase64 = formData.logo ? await fileToBase64(formData.logo) : '';
      const imageBase64s = formData.images ? await Promise.all(
        formData.images.map(file => fileToBase64(file))
      ) : [];

      // Generate DOCX-compatible HTML content with embedded images
      const docxContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>${formData.title || 'プレスリリース'}</title>
    <style>
        @page { margin: 15mm; size: A4; }
        body { font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; margin: 0; padding: 20px; line-height: 1.4; background: white; font-size: 11pt; }
        .page-break { page-break-before: always; }
        .header { display: table; width: 100%; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .header-left { display: table-cell; vertical-align: top; }
        .header-right { display: table-cell; vertical-align: top; text-align: right; font-size: 9pt; line-height: 1.3; }
        .press-release-title { font-size: 16pt; font-weight: bold; color: #000; }
        .main-title { font-size: 18pt; font-weight: bold; text-align: center; margin: 30px 0 20px 0; line-height: 1.3; border: 2px solid #000; padding: 15px; }
        .subtitle { font-size: 14pt; text-align: center; margin-bottom: 30px; font-weight: bold; }
        .overview-section { margin: 30px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #000; }
        .section-title { font-size: 14pt; font-weight: bold; margin: 20px 0 10px 0; padding: 5px 0; border-bottom: 1px solid #000; }
        .feature-box { margin: 20px 0; padding: 15px; border: 1px solid #ccc; background: #f9f9f9; }
        .contact-section { border-top: 2px solid #000; padding-top: 15px; margin-top: 40px; font-size: 10pt; }
        .two-column { display: table; width: 100%; margin: 30px 0; }
        .two-column-left { display: table-cell; width: 60%; vertical-align: top; padding-right: 30px; }
        .two-column-right { display: table-cell; width: 40%; vertical-align: top; }
        .product-specs { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .specs-title { font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .specs-table { width: 100%; border-collapse: collapse; font-size: 11pt; }
        .specs-table td { padding: 5px 10px; border-bottom: 1px solid #ddd; }
        .specs-label { font-weight: bold; width: 30%; }
        .company-box { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .company-title { font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .image-container { text-align: center; margin: 20px 0; }
        .image-side { width: 100%; margin-bottom: 20px; }
        .images-row { text-align: center; margin: 30px 0; }
        .images-row img { width: 200px; height: auto; margin: 0 10px; border: 1px solid #ddd; }
        .page-number { text-align: right; font-size: 10pt; margin-top: 20px; }
    </style>
</head>
<body>
    <!-- Page 1 -->
    <div class="header">
        <div class="header-left">
            <div class="press-release-title">Press Release</div>
        </div>
        <div class="header-right">
            <div>${formData.website || 'https://company.com/'}</div>
            <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
        </div>
    </div>

    ${imageBase64s.length > 0 ? 
      `<div class="image-container"><img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 350px; height: auto; border: 1px solid #ddd;"></div>` :
      `<div style="width: 100%; height: 180px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0;">製品画像</div>`
    }

    <div class="main-title">${formData.title || 'プレスリリースタイトル'}</div>
    <div class="subtitle">${formData.subtitle || formData.productServiceName || 'サブタイトル'}</div>
    <div class="overview-section">${formData.overview || 'プレスリリースの概要文がここに入ります。'}</div>

    <div class="section-title">背景・開発経緯</div>
    <p>${formData.background || '開発の背景や経緯について説明します。市場ニーズや技術革新の背景を詳しく記載し、なぜこの製品・サービスが必要とされているかを明確に説明します。'}</p>

    <div class="two-column">
        <div class="two-column-left">
            <div class="section-title">製品・サービス詳細</div>
            <p>${formData.productDetails || '製品・サービスの詳細な機能や特徴について説明します。技術的な革新性や独自性、ユーザーにとってのメリットを具体的に記載します。'}</p>
        </div>
        <div class="two-column-right">
          ${imageBase64s.length > 1 ? 
            `<img src="${imageBase64s[1]}" alt="画像2" class="image-side" style="border: 1px solid #ddd;">` :
            `<div style="width: 100%; height: 180px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center;">画像</div>`
          }
        </div>
    </div>

    <div class="contact-section">
        <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
        <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
        <div>
            ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
            ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
            ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
            ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
            ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
        </div>
    </div>
    <div class="page-number">1/3</div>

    <!-- Page 2 -->
    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
            </div>
            <div class="header-right">
                <div>${formData.website || 'https://company.com/'}</div>
                <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
            </div>
        </div>

        ${imageBase64s.length > 2 ? 
          `<div class="image-container"><img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;"></div>` :
          `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 30px 0;">製品画像</div>`
        }

        <div class="feature-box">
            <div class="section-title">特徴・強み</div>
            <p>${formData.features || '主な特徴や競合優位性について詳しく説明します。独自技術や特許技術、ユーザビリティの向上、コスト削減効果など、製品・サービスの価値提案を明確に示します。'}</p>
        </div>

        <div class="product-specs">
            <div class="specs-title">製品仕様</div>
            <table class="specs-table">
                <tr><td class="specs-label">製品名:</td><td>${formData.productServiceName || '製品・サービス名'}</td></tr>
                <tr><td class="specs-label">価格:</td><td>${formData.pricing || '価格設定'}</td></tr>
                <tr><td class="specs-label">仕様:</td><td>${formData.specifications || '技術仕様・スペック等'}</td></tr>
                <tr><td class="specs-label">対象ユーザー:</td><td>${formData.targetUser || 'ターゲットユーザー'}</td></tr>
                <tr><td class="specs-label">販売チャネル:</td><td>${formData.salesChannel || '販売チャネル'}</td></tr>
            </table>
        </div>

        ${imageBase64s.length > 3 ? 
          `<div class="images-row">
            ${imageBase64s.slice(3, 5).map((img, i) => `<img src="${img}" alt="画像${i+4}" style="width: 200px; height: auto; border: 1px solid #ddd; margin: 0 10px;">`).join('')}
          </div>` : ''
        }

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
        <div class="page-number">2/3</div>
    </div>

    <!-- Page 3 -->
    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
            </div>
            <div class="header-right">
                <div>${formData.website || 'https://company.com/'}</div>
                <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
            </div>
        </div>

        <div class="company-box">
            <div class="company-title">会社概要</div>
            <div style="margin-bottom: 15px;">
                <strong>会社名:</strong> ${formData.company || '会社名'}<br>
                <strong>代表者:</strong> ${formData.representative || '代表者名'}<br>
                <strong>設立:</strong> ${formData.establishedDate || '設立年'}<br>
                <strong>所在地:</strong> ${formData.companyAddress || '会社住所'}<br>
                <strong>Webサイト:</strong> ${formData.website || 'https://company.com/'}
            </div>
            <div>
                <strong>事業内容:</strong><br>
                ${formData.companyOverview || formData.businessDescription || '会社の事業内容や概要について説明します。主力事業や企業理念、今後の展開についても記載します。'}
            </div>
        </div>

        ${imageBase64s.length > 6 ? 
          `<div class="images-row">
            ${imageBase64s.slice(6, 8).map((img, i) => `<img src="${img}" alt="画像${i+7}" style="width: 200px; height: auto; border: 1px solid #ddd; margin: 0 10px;">`).join('')}
          </div>` :
          `<div class="images-row">
            <div style="width: 200px; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: inline-flex; align-items: center; justify-content: center; margin: 0 10px;">画像</div>
            <div style="width: 200px; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: inline-flex; align-items: center; justify-content: center; margin: 0 10px;">画像</div>
          </div>`
        }

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
        <div class="page-number">3/3</div>
    </div>
</body>
</html>`;

      const element = document.createElement('a');
      const file = new Blob([docxContent], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      element.href = URL.createObjectURL(file);
      element.download = `${formData.title || 'プレスリリース'}.docx`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      toast({
        title: "DOCX出力完了",
        description: "プレスリリースのDOCXドキュメントをダウンロードしました。",
      });
    } catch (error) {
      console.error('Document generation error:', error);
      toast({
        title: "生成エラー",
        description: "ドキュメントの生成に失敗しました。",
        variant: "destructive",
      });
    }
  };

  const generatePreview = async () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "プレビューエラー",
        description: "必須項目を入力してからプレビューしてください。",
        variant: "destructive",
      });
      return;
    }

    try {
      const logoBase64 = formData.logo ? await fileToBase64(formData.logo) : '';
      const imageBase64s = formData.images ? await Promise.all(
        formData.images.map(file => fileToBase64(file))
      ) : [];

      const previewContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>プレビュー - ${formData.title}</title>
    <style>
        @page { margin: 15mm; size: A4; }
        body { font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; margin: 0; padding: 20px; line-height: 1.4; background: white; font-size: 11px; max-width: 800px; margin: 0 auto; }
        .page { page-break-after: always; min-height: 80vh; padding-bottom: 60px; position: relative; }
        .page:last-child { page-break-after: auto; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .press-release-title { font-size: 16px; font-weight: bold; color: #000; }
        .header-right { text-align: right; font-size: 9px; line-height: 1.3; }
        .main-title { font-size: 18px; font-weight: bold; text-align: center; margin: 30px 0 20px 0; line-height: 1.3; border: 2px solid #000; padding: 15px; }
        .subtitle { font-size: 14px; text-align: center; margin-bottom: 30px; font-weight: bold; }
        .overview-section { margin: 30px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #000; }
        .section-title { font-size: 14px; font-weight: bold; margin: 20px 0 10px 0; padding: 5px 0; border-bottom: 1px solid #000; }
        .feature-box { margin: 20px 0; padding: 15px; border: 1px solid #ccc; background: #f9f9f9; }
        .contact-section { border-top: 2px solid #000; padding-top: 15px; margin-top: 40px; font-size: 10px; position: absolute; bottom: 20px; width: calc(100% - 40px); }
        .two-column { display: grid; grid-template-columns: 1fr 300px; gap: 30px; margin: 30px 0; align-items: start; }
        .product-specs { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .specs-title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .specs-grid { display: grid; grid-template-columns: auto 1fr; gap: 10px 20px; font-size: 11px; }
        .specs-label { font-weight: bold; white-space: nowrap; }
        .company-box { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .company-title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .page-number { position: absolute; bottom: 5px; right: 20px; font-size: 10px; }
    </style>
</head>
<body>
    <!-- Page 1 -->
    <div class="page">
        <div class="header">
            <div class="header-left">
                ${logoBase64 ? 
                  `<img src="${logoBase64}" alt="Company Logo" style="width: 80px; height: auto; margin-bottom: 10px;">` :
                  `<div style="width: 80px; height: 40px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; font-size: 10px;">ロゴ</div>`
                }
                <div class="press-release-title">Press Release</div>
                <div style="font-size: 10px;">${formData.releaseDate || '2025.5'} | 1 / 3</div>
            </div>
            <div class="header-right">
                <div style="font-size: 10px;">${formData.website || 'https://company.com/'}</div>
                <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
            </div>
        </div>

        ${imageBase64s.length > 0 ? 
          `<div style="text-align: center; margin: 20px 0;"><img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 350px; height: auto; border: 1px solid #ddd;"></div>` :
          `<div style="width: 100%; height: 180px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0;">製品画像</div>`
        }

        <div class="main-title">${formData.title || 'プレスリリースタイトル'}</div>
        <div class="subtitle">${formData.subtitle || formData.productServiceName || 'サブタイトル'}</div>
        <div class="overview-section">${formData.overview || 'プレスリリースの概要文がここに入ります。'}</div>

        <div class="section-title">背景・開発経緯</div>
        <p>${formData.background || '開発の背景や経緯について説明します。市場ニーズや技術革新の背景を詳しく記載し、なぜこの製品・サービスが必要とされているかを明確に説明します。'}</p>

        <div class="two-column">
            <div>
                <div class="section-title">製品・サービス詳細</div>
                <p>${formData.productDetails || '製品・サービスの詳細な機能や特徴について説明します。技術的な革新性や独自性、ユーザーにとってのメリットを具体的に記載します。'}</p>
            </div>
            <div>
              ${imageBase64s.length > 1 ? 
                `<img src="${imageBase64s[1]}" alt="画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                `<div style="width: 250px; height: 180px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center;">画像</div>`
              }
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
        <div class="page-number">1/3</div>
    </div>

    <!-- Page 2 -->
    <div class="page">
        <div class="header">
            <div class="press-release-title">Press Release</div>
            <div class="header-right">
                <div>${formData.website || 'https://company.com/'}</div>
                <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
            </div>
        </div>

        ${imageBase64s.length > 2 ? 
          `<div style="text-align: center; margin: 30px 0;"><img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;"></div>` :
          `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 30px 0;">製品画像</div>`
        }

        <div class="feature-section">
            <div class="section-title">特徴・強み</div>
            <div style="display: flex; gap: 20px; margin: 20px 0;">
                <div style="flex: 1;">
                    <p style="font-size: 12px; line-height: 1.6;">${formData.features || '主な特徴や競合優位性について詳しく説明します。独自技術や特許技術、ユーザビリティの向上、コスト削減効果など、製品・サービスの価値提案を明確に示します。'}</p>
                </div>
                <div style="flex: 1;">
                    ${imageBase64s.length > 3 ? 
                      `<img src="${imageBase64s[3]}" alt="特徴画像" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">特徴画像</div>`
                    }
                </div>
            </div>
        </div>

        <!-- 3つの特徴項目 -->
        <div class="three-features" style="margin: 30px 0;">
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">職人の手で、一本ずつ丁寧に「目立て」</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリの刃は、「たがね」と呼ばれる鋼を打ち込んで立てて作られます。この工程は「目立て」と呼ばれ、専用の目立て機を用いながら、職人が一本ずつ丁寧に仕上げています。</p>
            </div>
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">はじめての爪ヤスリにもおすすめ</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリ目の幅は従来品より広く、削りやすさにもこだわりました。"押しても、引いても"使えるから、初めて使う方でも簡単にケアできる設計です。</p>
            </div>
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">軽くて丈夫、環境にもやさしいアルミニウム製</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">素材は、缶などにも使われるリサイクル率90％以上のアルミニウム。とっても軽くて扱いやすく、長さ10cm・厚さ1mm・重さはたったの4g。</p>
            </div>
        </div>

        <div class="product-specs">
            <div class="specs-title">製品仕様</div>
            <div class="specs-grid">
                <div class="specs-label">製品名:</div>
                <div>${formData.productServiceName || '製品・サービス名'}</div>
                <div class="specs-label">価格:</div>
                <div>${formData.pricing || '価格設定'}</div>
                <div class="specs-label">仕様:</div>
                <div>${formData.specifications || '技術仕様・スペック等'}</div>
                <div class="specs-label">対象ユーザー:</div>
                <div>${formData.targetUser || 'ターゲットユーザー'}</div>
                <div class="specs-label">販売チャネル:</div>
                <div>${formData.salesChannel || '販売チャネル'}</div>
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
        <div class="page-number">2/3</div>
    </div>

    <!-- Page 3 -->
    <div class="page">
        <div class="header">
            <div class="press-release-title">Press Release</div>
            <div class="header-right">
                <div>${formData.website || 'https://company.com/'}</div>
                <div>${formData.company || '会社名'}<br>${formData.companyAddress || '住所'}</div>
            </div>
        </div>

        <div style="display: flex; gap: 30px;">
            <div style="flex: 1;">
                <div class="company-title">会社概要</div>
                <div style="margin-bottom: 15px;">
                    <strong>${formData.company || '会社名'}</strong>
                </div>
                <div style="font-size: 11px; line-height: 1.8;">
                    <strong>代表取締役</strong> ${formData.representative || '代表者名'}<br>
                    <strong>所在地</strong> ${formData.companyAddress || '会社住所'}<br>
                    <strong>Tel</strong> ${formData.contactPhone || '電話番号'}<br>
                    <strong>Fax</strong> ${formData.contactPhone ? formData.contactPhone.replace(/(\d{4})-(\d{2})-(\d{4})/, '$1-$2-4151') : 'FAX番号'}<br>
                    <strong>創業</strong> ${formData.establishedDate || '設立年'}<br>
                    <strong>事業内容</strong> ${formData.businessDescription || '事業内容'}<br>
                    <strong>URL</strong> ${formData.website || 'https://company.com/'}
                </div>
                <div style="margin-top: 15px; font-size: 11px; line-height: 1.6;">
                    ${formData.companyOverview || '会社の詳細説明がここに入ります。'}
                </div>
            </div>
            
            <div style="flex: 1;">
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${imageBase64s.length > 4 ? 
                      `<img src="${imageBase64s[4]}" alt="会社画像1" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像1</div>`
                    }
                    ${imageBase64s.length > 5 ? 
                      `<img src="${imageBase64s[5]}" alt="会社画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像2</div>`
                    }
                    ${imageBase64s.length > 6 ? 
                      `<img src="${imageBase64s[6]}" alt="会社画像3" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像3</div>`
                    }
                </div>
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
        <div class="page-number">3/3</div>
    </div>
</body>
</html>`;

      const previewWindow = window.open('', '_blank');
      if (previewWindow) {
        previewWindow.document.write(previewContent);
        previewWindow.document.close();
      } else {
        toast({
          title: "プレビューエラー",
          description: "ポップアップがブロックされました。ブラウザの設定を確認してください。",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Preview generation error:', error);
      toast({
        title: "プレビューエラー",
        description: "プレビューの生成に失敗しました。",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // カテゴリー変更時のフィールド自動更新
  const handleCategoryChange = (category: string) => {
    setFormData(prev => ({ ...prev, category }));
    
    toast({
      title: "カテゴリー変更",
      description: `${category}を選択しました。対応するフィールドが表示されます。`,
    });
  };

  const getMediaTypeDescription = (mediaType: string): string => {
    const descriptions = {
      "TV": "視覚的で分かりやすい表現、短い文章、エンターテイメント性を重視",
      "新聞": "事実重視、客観的な文章、5W1Hを明確に、見出しを効果的に活用",
      "ラジオ": "聞き取りやすい文章、音で理解できる表現、繰り返しを効果的に使用",
      "雑誌": "詳細な説明、専門性の高い内容、読者層に合わせた文体",
      "Web": "読みやすい構成、SEOを意識したキーワード、リンクしやすい文章",
      "SNS": "短文でインパクト重視、ハッシュタグ活用、シェアされやすい文章",
      "ブログ": "親しみやすい文体、個人的な視点、読者との距離感を近く",
      "業界誌": "専門用語を適切に使用、業界関係者向けの詳細な技術情報",
      "一般": "幅広い読者層に対応、バランスの取れた標準的な文章スタイル"
    };
    return descriptions[mediaType] || "標準的な文章スタイルで生成されます";
  };

  const getGenreDescription = (genre: string): string => {
    const descriptions = {
      "ニュース・報道": "速報性と信頼性を重視、社会的影響度やニュース価値を強調",
      "ビジネス・経済": "市場インパクト、収益性、業界動向、投資価値を中心とした内容",
      "テクノロジー・IT": "技術革新性、デジタル化、AI活用、未来性を前面に押し出し",
      "ライフスタイル": "日常生活での利便性、生活の質向上、トレンド性を重視",
      "ファッション・美容": "デザイン性、トレンド感、スタイリッシュさ、美的価値を強調",
      "グルメ・食品": "味覚、食体験、健康性、話題性、SNS映えを重視",
      "健康・医療": "健康効果、安全性、科学的根拠、予防・改善効果を中心に",
      "教育・学習": "学習効果、教育価値、スキル向上、知識習得の観点から",
      "エンターテイメント": "楽しさ、話題性、エンタメ価値、体験の魅力を前面に",
      "スポーツ・フィットネス": "パフォーマンス向上、運動効果、競技性、体力向上を強調",
      "旅行・観光": "体験価値、非日常性、発見、冒険、思い出作りを重視",
      "アート・文化": "芸術性、文化的価値、創造性、表現力、美学を中心に",
      "家庭・育児": "家族の絆、子育て支援、安心・安全、成長サポートを重視",
      "インテリア・住まい": "快適性、デザイン性、機能性、空間演出を強調",
      "自動車・乗り物": "性能、安全性、先進技術、運転体験を中心とした内容",
      "ペット・動物": "動物愛護、ペットとの絆、健康管理、愛らしさを重視",
      "環境・サステナビリティ": "環境配慮、持続可能性、エコロジー、社会責任を強調",
      "金融・投資": "資産価値、投資効果、リスク管理、将来性を中心に"
    };
    return descriptions[genre] || "ジャンルに特化した観点で内容を最適化します";
  };

  const convertToGenre = async () => {
    if (!formData.targetGenre || !formData.title || !formData.company) {
      toast({
        title: "変換エラー",
        description: "ジャンル、タイトル、会社名を選択・入力してください。",
        variant: "destructive",
      });
      return;
    }

    setGeneratingField('genre-conversion');
    try {
      const response = await apiRequest('POST', '/api/ai/convert-to-genre', {
        originalContent: {
          title: formData.title,
          overview: formData.overview,
          background: formData.background,
          productDetails: formData.productDetails,
          features: formData.features,
          targetUser: formData.targetUser
        },
        targetGenre: formData.targetGenre,
        company: formData.company,
        category: formData.category,
        mediaType: formData.mediaType
      });
      
      const result = await response.json();
      if (result.convertedContent) {
        setFormData(prev => ({ 
          ...prev, 
          ...result.convertedContent,
          title: result.convertedContent.title || prev.title
        }));
        toast({
          title: "ジャンル変換完了",
          description: `${formData.targetGenre}向けに内容を最適化しました。`,
        });
      }
    } catch (error) {
      console.error('Genre conversion error:', error);
      toast({
        title: "変換エラー",
        description: "ジャンル変換に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    } finally {
      setGeneratingField(null);
    }
  };

  // カテゴリごとの動的フィールドを取得
  const getCurrentCategoryFields = () => {
    return categoryFields[formData.category as keyof typeof categoryFields] || [];
  };

  // カテゴリ別のフィールドラベルを取得
  const getFieldLabel = (fieldName: string, category: string) => {
    const categorySpecificLabels = {
      "新製品": {
        overview: "製品概要（350-400文字）",
        productDetails: "製品詳細（280-300文字）",
        background: "開発背景・経緯",
        targetUser: "ターゲット市場",
        features: "製品特徴・強み"
      },
      "新サービス": {
        overview: "サービス概要（350-400文字）",
        productDetails: "サービス詳細（280-300文字）", 
        background: "サービス開発背景",
        targetUser: "対象ユーザー層",
        features: "サービス特徴・強み"
      },
      "業務提携": {
        overview: "提携概要（350-400文字）",
        productDetails: "提携詳細（280-300文字）",
        background: "提携背景・目的",
        targetUser: "対象顧客・市場",
        features: "提携メリット・効果"
      },
      "人事": {
        overview: "人事施策概要（350-400文字）",
        productDetails: "制度詳細（280-300文字）",
        background: "導入背景・目的",
        targetUser: "対象社員・求職者",
        features: "制度特徴・メリット"
      },
      "決算": {
        overview: "業績概要（350-400文字）",
        productDetails: "業績詳細（280-300文字）",
        background: "業績達成背景",
        targetUser: "株主・投資家",
        features: "業績ハイライト"
      },
      "イベント・キャンペーン": {
        overview: "イベント概要（350-400文字）",
        eventHighlights: "見どころ・ハイライト",
        eventBenefits: "特典・メリット",
        eventOrganizers: "主催者・運営",
        eventSponsors: "協力・スポンサー",
        background: "開催背景・目的",
        targetUser: "参加対象者",
        eventLocation: "開催場所",
        eventStartDate: "開始日",
        eventEndDate: "終了日",
        eventTime: "開催時間",
        eventCapacity: "定員",
        eventRegistration: "申込方法",
        eventFormat: "開催形式（オンライン/オフライン）",
        eventParticipationMethod: "参加方法",
        eventCost: "参加費用"
      },
      "調査・レポート": {
        overview: "調査概要（350-400文字）",
        productDetails: "調査詳細（280-300文字）",
        background: "調査実施背景",
        targetUser: "対象読者・利用者",
        features: "調査特徴・価値"
      },
      "その他": {
        overview: "概要（350-400文字）",
        productDetails: "詳細（280-300文字）",
        background: "背景・経緯",
        targetUser: "ターゲット・対象者",
        features: "特徴・強み"
      }
    };

    const categoryLabels = categorySpecificLabels[category as keyof typeof categorySpecificLabels];
    if (categoryLabels && categoryLabels[fieldName as keyof typeof categoryLabels]) {
      return categoryLabels[fieldName as keyof typeof categoryLabels];
    }

    // デフォルトのフィールドラベル
    const defaultLabels: Record<string, string> = {
      productServiceName: "製品・サービス名",
      overview: "概要（350-400文字）",
      targetUser: "ターゲットユーザー",
      background: "背景・開発経緯",
      productDetails: "詳細（280-300文字）",
      features: "特徴・強み",
      specifications: "仕様・スペック",
      pricing: "価格",
      salesChannel: "販売チャネル",
      releaseSchedule: "リリーススケジュール",
      serviceType: "サービス種別",
      serviceScope: "サービス範囲",
      availabilityArea: "提供エリア",
      eventLocation: "開催場所",
      eventStartDate: "開始日",
      eventEndDate: "終了日",
      eventTime: "開催時間",
      eventCapacity: "定員",
      eventRegistration: "申込方法",
      eventFormat: "開催形式（オンライン/オフライン）",
      eventHighlights: "見どころ・ハイライト",
      eventBenefits: "特典・メリット",
      eventOrganizers: "主催者・運営",
      eventSponsors: "協力・スポンサー",
      eventParticipationMethod: "参加方法",
      eventCost: "参加費用",
      announcementType: "発表種別",
      effectiveDate: "実施日",
      stakeholderImpact: "ステークホルダーへの影響",
      futureExpansion: "今後の展開",
      competitiveAdvantage: "競合優位性",
      modelNumber: "型番",
      dimensions: "サイズ・寸法",
      weight: "重量",
      warranty: "保証期間",
      companyOverview: "会社概要"
    };

    return defaultLabels[fieldName] || fieldName;
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    setFormData(prev => ({ ...prev, images: [...prev.images, ...imageFiles] }));
  };

  const handleLogoUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const logoFile = files[0];
    if (logoFile.type.startsWith('image/')) {
      setFormData(prev => ({ ...prev, logo: logoFile }));
    }
  };

  const handleSourceDocumentUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setFormData(prev => ({ ...prev, sourceDocument: file }));
    
    toast({
      title: "資料をアップロードしました",
      description: "AIが資料を解析して各項目を自動生成しています...",
    });
    
    await extractDataFromDocument(file);
  };

  const extractDataFromDocument = async (file: File) => {
    try {
      setExtracting(true);
      const text = await readFileAsText(file);
      
      if (!text || text.trim().length < 5) {
        toast({
          title: "ファイル読み込み完了",
          description: `${file.name}をアップロードしました。手動で各項目を入力してください。`,
        });
        return;
      }
      
      const response = await apiRequest('POST', '/api/ai/analyze-document', { content: text });
      const result = await response.json();
      
      if (result.extractedData) {
        // 空でないフィールドのみを更新、ただし既存のカテゴリは保持
        const nonEmptyData = Object.fromEntries(
          Object.entries(result.extractedData).filter(([key, value]) => 
            value && (typeof value === 'string' ? value.trim() !== '' : true)
          )
        );
        
        if (Object.keys(nonEmptyData).length > 0) {
          setFormData(prev => ({ 
            ...prev, 
            ...nonEmptyData,
            // 既存のカテゴリが設定されている場合は保持
            category: prev.category || nonEmptyData.category
          }));
          toast({
            title: "AI解析完了",
            description: "資料からAIが各項目を自動生成しました。内容をご確認ください。",
          });
        } else {
          toast({
            title: "ファイル処理完了",
            description: "ファイルを読み込みました。手動で各項目を入力してください。",
          });
        }
      } else {
        toast({
          title: "ファイル処理完了",
          description: "ファイルを読み込みました。手動で各項目を入力してください。",
        });
      }
    } catch (error) {
      console.error("Document extraction error:", error);
      toast({
        title: "ファイル処理完了", 
        description: `${file.name}をアップロードしました。手動で各項目を入力してください。`,
      });
    } finally {
      setExtracting(false);
    }
  };

  const readFileAsText = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    
    // PDF, Word, Excelファイルは専用のAPIで処理
    if (file.type === 'application/pdf' || 
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.type === 'application/vnd.ms-excel') {
      
      try {
        const response = await fetch('/api/extract-document', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Document extraction API error:', errorData);
          return `ファイル「${file.name}」を読み込みました。手動で入力してください。`;
        }
        
        const result = await response.json();
        
        if (result.text && result.text.trim().length > 0) {
          return result.text;
        } else {
          return `ファイル「${file.name}」を読み込みました。手動で入力してください。`;
        }
      } catch (error) {
        console.error('Document extraction error:', error);
        return `ファイル「${file.name}」の処理でエラーが発生しました。手動で入力してください。`;
      }
    } else {
      // プレーンテキストファイルの場合
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve(event.target?.result as string);
        };
        reader.onerror = () => {
          reject(new Error('ファイル読み込みエラー'));
        };
        reader.readAsText(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo: null }));
  };

  const removeSourceDocument = () => {
    setFormData(prev => ({ ...prev, sourceDocument: null }));
  };

  return (
    <div className="min-h-screen arigato-gradient p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 pt-8">
          <h1 className="text-4xl font-bold text-stone-800 mb-3">ジドリリ</h1>
          <p className="text-lg text-stone-600">プレスリリース自動生成ツール</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {/* カテゴリ選択を最初に配置 */}
            <Card className="arigato-card border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-stone-800">
                  <Type className="w-5 h-5 text-blue-700" />
                  1. カテゴリ選択
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="category">
                      プレスリリースのカテゴリを選択してください <span className="text-blue-600">*</span>
                    </Label>
                    <Select value={formData.category} onValueChange={handleCategoryChange}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="カテゴリを選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="新製品">新製品</SelectItem>
                        <SelectItem value="新サービス">新サービス</SelectItem>
                        <SelectItem value="業務提携">業務提携</SelectItem>
                        <SelectItem value="人事">人事</SelectItem>
                        <SelectItem value="決算">決算</SelectItem>
                        <SelectItem value="イベント・キャンペーン">イベント・キャンペーン</SelectItem>
                        <SelectItem value="調査・レポート">調査・レポート</SelectItem>
                        <SelectItem value="その他">その他</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.category && (
                      <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <div className="text-sm text-blue-800 font-medium mb-2">
                          <Sparkles className="w-4 h-4 inline mr-1" />
                          {formData.category}用のフィールドが表示されます
                        </div>
                        <div className="text-xs text-blue-600">
                          選択したカテゴリに応じて、必要な入力項目が自動的に調整されます。
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 媒体選択セクション */}
            <Card className="arigato-card border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-stone-800">
                  <FileText className="w-5 h-5 text-blue-700" />
                  2. 媒体別文章スタイル選択
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="mediaType">
                      対象媒体を選択してください（各媒体に適した文章スタイルで生成されます）
                    </Label>
                    <Select value={formData.mediaType} onValueChange={(value) => handleInputChange('mediaType', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="媒体を選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TV">TV・テレビ番組</SelectItem>
                        <SelectItem value="新聞">新聞</SelectItem>
                        <SelectItem value="ラジオ">ラジオ</SelectItem>
                        <SelectItem value="雑誌">雑誌</SelectItem>
                        <SelectItem value="Web">Web・オンラインメディア</SelectItem>
                        <SelectItem value="SNS">SNS・ソーシャルメディア</SelectItem>
                        <SelectItem value="ブログ">ブログ・個人メディア</SelectItem>
                        <SelectItem value="業界誌">業界誌・専門誌</SelectItem>
                        <SelectItem value="一般">一般向け・汎用</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.mediaType && (
                      <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <div className="text-sm text-blue-800 font-medium mb-2">
                          <Sparkles className="w-4 h-4 inline mr-1" />
                          {getMediaTypeDescription(formData.mediaType)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ジャンル変換セクション */}
            {(formData.title && formData.company && formData.overview) && (
              <Card className="arigato-card border-none bg-gradient-to-r from-purple-50 to-blue-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-stone-800">
                    <Sparkles className="w-5 h-5 text-purple-700" />
                    3. ジャンル特化変換（既存内容を最適化）
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-purple-100 border border-purple-200 rounded-xl p-4">
                      <div className="text-sm text-purple-800 font-medium mb-2">
                        ✨ 作成済みのプレスリリースを特定ジャンルに最適化
                      </div>
                      <div className="text-xs text-purple-600">
                        既存の内容を保持しながら、各ジャンルで取り上げられやすい角度で内容を再構成します
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="targetGenre">
                        変換ジャンルを選択してください
                      </Label>
                      <Select value={formData.targetGenre} onValueChange={(value) => handleInputChange('targetGenre', value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="ジャンルを選択してください" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ニュース・報道">ニュース・報道</SelectItem>
                          <SelectItem value="ビジネス・経済">ビジネス・経済</SelectItem>
                          <SelectItem value="テクノロジー・IT">テクノロジー・IT</SelectItem>
                          <SelectItem value="ライフスタイル">ライフスタイル</SelectItem>
                          <SelectItem value="ファッション・美容">ファッション・美容</SelectItem>
                          <SelectItem value="グルメ・食品">グルメ・食品</SelectItem>
                          <SelectItem value="健康・医療">健康・医療</SelectItem>
                          <SelectItem value="教育・学習">教育・学習</SelectItem>
                          <SelectItem value="エンターテイメント">エンターテイメント</SelectItem>
                          <SelectItem value="スポーツ・フィットネス">スポーツ・フィットネス</SelectItem>
                          <SelectItem value="旅行・観光">旅行・観光</SelectItem>
                          <SelectItem value="アート・文化">アート・文化</SelectItem>
                          <SelectItem value="家庭・育児">家庭・育児</SelectItem>
                          <SelectItem value="インテリア・住まい">インテリア・住まい</SelectItem>
                          <SelectItem value="自動車・乗り物">自動車・乗り物</SelectItem>
                          <SelectItem value="ペット・動物">ペット・動物</SelectItem>
                          <SelectItem value="環境・サステナビリティ">環境・サステナビリティ</SelectItem>
                          <SelectItem value="金融・投資">金融・投資</SelectItem>
                        </SelectContent>
                      </Select>
                      {formData.targetGenre && (
                        <div className="mt-3 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                          <div className="text-sm text-purple-800 font-medium mb-2">
                            <Sparkles className="w-4 h-4 inline mr-1" />
                            {formData.targetGenre}での最適化ポイント
                          </div>
                          <div className="text-xs text-purple-600">
                            {getGenreDescription(formData.targetGenre)}
                          </div>
                        </div>
                      )}
                    </div>
                    {formData.targetGenre && (
                      <Button
                        type="button"
                        onClick={convertToGenre}
                        disabled={generatingField === 'genre-conversion'}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                      >
                        {generatingField === 'genre-conversion' ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {formData.targetGenre}向けに変換中...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            {formData.targetGenre}向けに最適化
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {formData.category && (
              <>
                <Card className="arigato-card border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-stone-800">
                      <FileUp className="w-5 h-5 text-blue-700" />
                      4. 資料アップロード（自動入力）
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>プレスリリース用資料（PDF・Word・Excel・テキスト）</Label>
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={sourceDocumentInputRef}
                        onChange={(e) => handleSourceDocumentUpload(e.target.files)}
                        accept=".pdf,.txt,.doc,.docx,.xlsx,.xls"
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        onClick={() => sourceDocumentInputRef.current?.click()}
                        disabled={extracting}
                        className="w-full border-dashed border-2 h-20"
                      >
                        {extracting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            解析中...
                          </>
                        ) : (
                          <>
                            <Upload className="w-6 h-6 mr-2" />
                            資料をアップロードして自動入力
                          </>
                        )}
                      </Button>
                      {formData.sourceDocument && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-sm text-gray-600">{formData.sourceDocument.name}</span>
                          <Button variant="ghost" size="sm" onClick={removeSourceDocument}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* カテゴリ別動的フィールド表示 */}
            {formData.category && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Type className="w-5 h-5" />
                    5. {formData.category}向け入力項目
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {getCurrentCategoryFields().map((fieldName) => (
                        <div key={fieldName} className="col-span-1">
                          <Label htmlFor={fieldName}>
                            {getFieldLabel(fieldName, formData.category)}
                            {fieldName === 'overview' || fieldName === 'productDetails' ? (
                              <span className="text-blue-600"> *</span>
                            ) : null}
                          </Label>
                          {fieldName.includes('Date') ? (
                            <Input
                              id={fieldName}
                              type="date"
                              value={formData[fieldName as keyof FormData] as string}
                              onChange={(e) => handleInputChange(fieldName as keyof FormData, e.target.value)}
                            />
                          ) : fieldName === 'overview' || fieldName === 'productDetails' || fieldName === 'background' || fieldName === 'features' ? (
                            <div className="space-y-2">
                              <Textarea
                                id={fieldName}
                                placeholder={`${getFieldLabel(fieldName, formData.category)}を入力してください`}
                                value={formData[fieldName as keyof FormData] as string}
                                onChange={(e) => handleInputChange(fieldName as keyof FormData, e.target.value)}
                                rows={3}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => generateFieldContent(fieldName)}
                                disabled={!formData.title || !formData.company || generatingField === fieldName}
                                className="w-full"
                              >
                                {generatingField === fieldName ? (
                                  <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    AI生成中...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    AIで自動生成
                                  </>
                                )}
                              </Button>
                            </div>
                          ) : (
                            <Input
                              id={fieldName}
                              placeholder={`${getFieldLabel(fieldName, formData.category)}を入力してください`}
                              value={formData[fieldName as keyof FormData] as string}
                              onChange={(e) => handleInputChange(fieldName as keyof FormData, e.target.value)}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
            )}

            {/* 基本情報 */}
                <Card>
                  <CardHeader>
                    <CardTitle>6. 基本情報</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="releaseDate">
                      発表日 <span className="text-blue-600">*</span>
                    </Label>
                    <Input
                      id="releaseDate"
                      type="date"
                      value={formData.releaseDate}
                      onChange={(e) => handleInputChange('releaseDate', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="title">
                      タイトル（30文字以内） <span className="text-blue-600">*</span>
                    </Label>
                    <Input
                      id="title"
                      placeholder="プレスリリースのタイトル"
                      maxLength={30}
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                    />
                    <div className="text-sm text-gray-500 mt-1">{formData.title.length}/30文字</div>
                  </div>
                  <div>
                    <Label htmlFor="subtitle">サブタイトル（50文字以内）</Label>
                    <Input
                      id="subtitle"
                      placeholder="サブタイトル（任意）"
                      maxLength={50}
                      value={formData.subtitle}
                      onChange={(e) => handleInputChange('subtitle', e.target.value)}
                    />
                    <div className="text-sm text-gray-500 mt-1">{formData.subtitle.length}/50文字</div>
                  </div>
                  <div>
                    <Label htmlFor="company">
                      会社名 <span className="text-blue-600">*</span>
                    </Label>
                    <Input
                      id="company"
                      placeholder="株式会社○○"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="representative">代表者名</Label>
                    <Input
                      id="representative"
                      placeholder="代表取締役社長 山田太郎"
                      value={formData.representative}
                      onChange={(e) => handleInputChange('representative', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">
                      Webサイト <span className="text-blue-600">*</span>
                    </Label>
                    <Input
                      id="website"
                      placeholder="https://company.com"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label htmlFor="companyAddress">
                    会社住所 <span className="text-blue-600">*</span>
                  </Label>
                  <Input
                    id="companyAddress"
                    placeholder="東京都渋谷区..."
                    value={formData.companyAddress}
                    onChange={(e) => handleInputChange('companyAddress', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>5. 概要</CardTitle>
              </CardHeader>
              <CardContent>
                {/* カテゴリー別の概要関連項目 */}
                <div className="grid md:grid-cols-2 gap-4">
                  {formData.category === "新製品" || formData.category === "新サービス" ? (
                    <>
                      <div>
                        <Label htmlFor="productServiceName">
                          製品・サービス名 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="productServiceName"
                          placeholder="製品・サービスの名称"
                          value={formData.productServiceName}
                          onChange={(e) => handleInputChange('productServiceName', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="pricing">
                          価格 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="pricing"
                          placeholder="価格設定"
                          value={formData.pricing}
                          onChange={(e) => handleInputChange('pricing', e.target.value)}
                        />
                      </div>
                    </>
                  ) : formData.category === "イベント・キャンペーン" ? (
                    <>
                      <div>
                        <Label htmlFor="eventLocation">
                          開催場所 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="eventLocation"
                          placeholder="開催場所・会場"
                          value={formData.eventLocation}
                          onChange={(e) => handleInputChange('eventLocation', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="eventCost">
                          参加費用
                        </Label>
                        <Input
                          id="eventCost"
                          placeholder="参加費・入場料"
                          value={formData.eventCost}
                          onChange={(e) => handleInputChange('eventCost', e.target.value)}
                        />
                      </div>
                    </>
                  ) : formData.category === "業務提携" ? (
                    <>
                      <div>
                        <Label htmlFor="effectiveDate">
                          提携開始日 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="effectiveDate"
                          type="date"
                          value={formData.effectiveDate}
                          onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="stakeholderImpact">
                          提携相手企業
                        </Label>
                        <Input
                          id="stakeholderImpact"
                          placeholder="提携相手企業名"
                          value={formData.stakeholderImpact}
                          onChange={(e) => handleInputChange('stakeholderImpact', e.target.value)}
                        />
                      </div>
                    </>
                  ) : formData.category === "人事" ? (
                    <>
                      <div>
                        <Label htmlFor="effectiveDate">
                          実施日 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="effectiveDate"
                          type="date"
                          value={formData.effectiveDate}
                          onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="targetUser">
                          対象者
                        </Label>
                        <Input
                          id="targetUser"
                          placeholder="対象社員・求職者"
                          value={formData.targetUser}
                          onChange={(e) => handleInputChange('targetUser', e.target.value)}
                        />
                      </div>
                    </>
                  ) : formData.category === "決算" ? (
                    <>
                      <div>
                        <Label htmlFor="effectiveDate">
                          決算期間 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="effectiveDate"
                          type="date"
                          value={formData.effectiveDate}
                          onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="targetUser">
                          対象者
                        </Label>
                        <Input
                          id="targetUser"
                          placeholder="株主・投資家"
                          value={formData.targetUser}
                          onChange={(e) => handleInputChange('targetUser', e.target.value)}
                        />
                      </div>
                    </>
                  ) : formData.category === "調査・レポート" ? (
                    <>
                      <div>
                        <Label htmlFor="targetUser">
                          調査対象 <span className="text-blue-600">*</span>
                        </Label>
                        <Input
                          id="targetUser"
                          placeholder="調査対象・範囲"
                          value={formData.targetUser}
                          onChange={(e) => handleInputChange('targetUser', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="effectiveDate">
                          調査実施期間
                        </Label>
                        <Input
                          id="effectiveDate"
                          type="date"
                          value={formData.effectiveDate}
                          onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <Label htmlFor="targetUser">
                        対象・関係者
                      </Label>
                      <Input
                        id="targetUser"
                        placeholder="対象者・関係者"
                        value={formData.targetUser}
                        onChange={(e) => handleInputChange('targetUser', e.target.value)}
                      />
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="overview">
                      概要（400文字以内） <span className="text-blue-600">*</span>
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => generateFieldContent('overview')}
                      disabled={generatingField === 'overview'}
                    >
                      {generatingField === 'overview' ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4 mr-1" />
                      )}
                      AI生成
                    </Button>
                  </div>
                  <Textarea
                    id="overview"
                    placeholder="製品・サービスの詳細な概要説明（400文字程度で詳しく記載）"
                    maxLength={400}
                    rows={6}
                    value={formData.overview}
                    onChange={(e) => handleInputChange('overview', e.target.value)}
                  />
                  <div className="text-sm text-gray-500 mt-1">{formData.overview.length}/400文字</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>会社情報</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="companyOverview">会社概要</Label>
                    <Textarea
                      id="companyOverview"
                      placeholder="会社の概要・事業内容"
                      rows={4}
                      value={formData.companyOverview}
                      onChange={(e) => handleInputChange('companyOverview', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="businessDescription">事業内容</Label>
                    <Textarea
                      id="businessDescription"
                      placeholder="主要な事業内容"
                      rows={3}
                      value={formData.businessDescription}
                      onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="establishedDate">設立年</Label>
                      <Input
                        id="establishedDate"
                        placeholder="2000年"
                        value={formData.establishedDate}
                        onChange={(e) => handleInputChange('establishedDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>お問い合わせ先</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactPerson">担当者名</Label>
                    <Input
                      id="contactPerson"
                      placeholder="山田太郎"
                      value={formData.contactPerson}
                      onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactDepartment">部署名</Label>
                    <Input
                      id="contactDepartment"
                      placeholder="広報部"
                      value={formData.contactDepartment}
                      onChange={(e) => handleInputChange('contactDepartment', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPhone">電話番号</Label>
                    <Input
                      id="contactPhone"
                      placeholder="03-1234-5678"
                      value={formData.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail">メールアドレス</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      placeholder="contact@company.com"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label htmlFor="contactAddress">住所</Label>
                  <Input
                    id="contactAddress"
                    placeholder="東京都渋谷区..."
                    value={formData.contactAddress}
                    onChange={(e) => handleInputChange('contactAddress', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  画像アップロード
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>ロゴ画像</Label>
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={logoInputRef}
                        onChange={(e) => handleLogoUpload(e.target.files)}
                        accept="image/*"
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full border-dashed"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        ロゴをアップロード
                      </Button>
                      {formData.logo && (
                        <div className="mt-2 flex items-center gap-2">
                          <img
                            src={URL.createObjectURL(formData.logo)}
                            alt="Logo"
                            className="w-20 h-20 object-cover rounded border"
                          />
                          <span className="text-sm text-gray-600">{formData.logo.name}</span>
                          <Button variant="ghost" size="sm" onClick={removeLogo}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>製品・サービス画像（最大4枚）</Label>
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileUpload(e.target.files)}
                        accept="image/*"
                        multiple
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-dashed"
                        disabled={formData.images.length >= 8}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        画像をアップロード（{formData.images.length}/8）
                      </Button>
                      {formData.images.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          {formData.images.map((image, index) => (
                            <div key={index} className="relative">
                              <img
                                src={URL.createObjectURL(image)}
                                alt={`Image ${index + 1}`}
                                className="w-full h-32 object-cover rounded border"
                              />
                              <Button
                                variant="destructive"
                                size="sm"
                                className="absolute top-1 right-1"
                                onClick={() => removeImage(index)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                              <div className="text-xs text-gray-500 mt-1 truncate">
                                Photo {index + 1}: {image.name}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
              </>
            )}
          </div>

          <div className="space-y-4">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-center">レイアウト設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="compactColorLayout"
                      checked={layoutSettings.compactColorLayout}
                      onChange={(e) => setLayoutSettings(prev => ({
                        ...prev,
                        compactColorLayout: e.target.checked
                      }))}
                      className="w-4 h-4"
                    />
                    <label htmlFor="compactColorLayout" className="text-sm">
                      カラーバリエーションをコンパクトに配置
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="extraSpacing"
                      checked={layoutSettings.extraSpacing}
                      onChange={(e) => setLayoutSettings(prev => ({
                        ...prev,
                        extraSpacing: e.target.checked
                      }))}
                      className="w-4 h-4"
                    />
                    <label htmlFor="extraSpacing" className="text-sm">
                      セクション間に余分なスペースを追加
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="preventOverlap"
                      checked={layoutSettings.preventOverlap}
                      onChange={(e) => setLayoutSettings(prev => ({
                        ...prev,
                        preventOverlap: e.target.checked
                      }))}
                      className="w-4 h-4"
                    />
                    <label htmlFor="preventOverlap" className="text-sm">
                      黒い線との重複を防ぐ
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-center">出力・プレビュー</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={generatePreview} variant="outline" className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  プレビュー
                </Button>
                <Button onClick={generatePDFOutput} className="w-full arigato-button">
                  <FileText className="w-4 h-4 mr-2" />
                  PDF出力
                </Button>
                <Button onClick={generateDocumentOutput} variant="secondary" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  DOCX出力
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}