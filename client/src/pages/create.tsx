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
}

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
    sourceDocument: null
  });

  const [extracting, setExtracting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [generatingField, setGeneratingField] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sourceDocumentInputRef = useRef<HTMLInputElement>(null);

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
      const response = await aiGenerationMutation.mutateAsync({
        title: formData.title,
        company: formData.company
      });
      
      if (response[fieldName]) {
        setFormData(prev => ({ ...prev, [fieldName]: response[fieldName] }));
      }
    } catch (error) {
      console.error('Field generation error:', error);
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
      
      if (text.length < 10) {
        throw new Error("ファイルからテキストを読み取れませんでした。");
      }
      
      const response = await apiRequest('POST', '/api/ai/analyze-document', { content: text });
      const result = await response.json();
      
      if (result.extractedData) {
        setFormData(prev => ({ ...prev, ...result.extractedData }));
        toast({
          title: "AI解析完了",
          description: "資料からAIが各項目を自動生成しました。内容をご確認ください。",
        });
      } else {
        throw new Error("Failed to extract data");
      }
    } catch (error) {
      console.error("Document extraction error:", error);
      toast({
        title: "抽出エラー", 
        description: "資料の解析に失敗しました。手動で入力してください。",
        variant: "destructive",
      });
    } finally {
      setExtracting(false);
    }
  };

  const readFileAsText = async (file: File): Promise<string> => {
    if (file.type === 'application/pdf') {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch('/api/extract-pdf', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.text) {
          return result.text;
        } else {
          throw new Error('PDFからテキストを抽出できませんでした');
        }
      } catch (error) {
        console.error('PDF extraction error:', error);
        throw new Error('PDFファイルの処理に失敗しました');
      }
    } else {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">ジドリリ</h1>
          <p className="text-lg text-gray-600">プレスリリース自動生成ツール</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="w-5 h-5" />
                  資料アップロード（自動入力）
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>プレスリリース用資料（PDF・テキスト）</Label>
                    <div className="mt-2">
                      <input
                        type="file"
                        ref={sourceDocumentInputRef}
                        onChange={(e) => handleSourceDocumentUpload(e.target.files)}
                        accept=".pdf,.txt,.doc,.docx"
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

            <Card>
              <CardHeader>
                <CardTitle>基本情報</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">カテゴリ</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="カテゴリを選択" />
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
                  </div>
                  <div>
                    <Label htmlFor="releaseDate">
                      発表日 <span className="text-red-500">*</span>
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
                      タイトル（30文字以内） <span className="text-red-500">*</span>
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
                      会社名 <span className="text-red-500">*</span>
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
                      Webサイト <span className="text-red-500">*</span>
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
                    会社住所 <span className="text-red-500">*</span>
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
                <CardTitle>概要</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productServiceName">
                      製品・サービス名 <span className="text-red-500">*</span>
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
                      価格 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="pricing"
                      placeholder="価格設定"
                      value={formData.pricing}
                      onChange={(e) => handleInputChange('pricing', e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="overview">
                      概要（400文字以内） <span className="text-red-500">*</span>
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
                <CardTitle>詳細</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="background">
                        背景（200文字以内） <span className="text-red-500">*</span>
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => generateFieldContent('background')}
                        disabled={generatingField === 'background'}
                      >
                        {generatingField === 'background' ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-1" />
                        )}
                        AI生成
                      </Button>
                    </div>
                    <Textarea
                      id="background"
                      placeholder="製品・サービス開発の背景"
                      maxLength={200}
                      rows={4}
                      value={formData.background}
                      onChange={(e) => handleInputChange('background', e.target.value)}
                    />
                    <div className="text-sm text-gray-500 mt-1">{formData.background.length}/200文字</div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="productDetails">
                        製品・サービス詳細（300文字以内） <span className="text-red-500">*</span>
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => generateFieldContent('productDetails')}
                        disabled={generatingField === 'productDetails'}
                      >
                        {generatingField === 'productDetails' ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-1" />
                        )}
                        AI生成
                      </Button>
                    </div>
                    <Textarea
                      id="productDetails"
                      placeholder="製品・サービスの詳細説明"
                      maxLength={300}
                      rows={5}
                      value={formData.productDetails}
                      onChange={(e) => handleInputChange('productDetails', e.target.value)}
                    />
                    <div className="text-sm text-gray-500 mt-1">{formData.productDetails.length}/300文字</div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="features">
                        特徴・強み（300文字以内） <span className="text-red-500">*</span>
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => generateFieldContent('features')}
                        disabled={generatingField === 'features'}
                      >
                        {generatingField === 'features' ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-1" />
                        )}
                        AI生成
                      </Button>
                    </div>
                    <Textarea
                      id="features"
                      placeholder="主な特徴や競合優位性"
                      maxLength={300}
                      rows={5}
                      value={formData.features}
                      onChange={(e) => handleInputChange('features', e.target.value)}
                    />
                    <div className="text-sm text-gray-500 mt-1">{formData.features.length}/300文字</div>
                  </div>

                  <div>
                    <Label htmlFor="specifications">仕様</Label>
                    <Textarea
                      id="specifications"
                      placeholder="技術仕様・スペック等"
                      rows={3}
                      value={formData.specifications}
                      onChange={(e) => handleInputChange('specifications', e.target.value)}
                    />
                  </div>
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
          </div>

          <div className="space-y-4">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-center">出力・プレビュー</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={generatePreview} variant="outline" className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  プレビュー
                </Button>
                <Button onClick={generatePDFOutput} className="w-full">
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