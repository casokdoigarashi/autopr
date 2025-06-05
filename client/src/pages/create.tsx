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
  // 基本情報
  category: string;
  title: string;
  subtitle: string;
  company: string;
  department: string;
  representative: string;
  companyAddress: string;
  website: string;
  releaseDate: string;
  // 概要
  productServiceName: string;
  overview: string;
  targetUser: string;
  marketSize: string;
  releaseSchedule: string;
  salesChannel: string;
  pricing: string;
  // 詳細
  background: string;
  productDetails: string;
  features: string;
  useCases: string;
  competitiveAdvantage: string;
  futureExpansion: string;
  // 商品情報
  specifications: string;
  technicalElements: string;
  productPricing: string;
  bundledItems: string;
  salesChannels: string;
  campaigns: string;
  // 会社情報
  companyOverview: string;
  businessDescription: string;
  establishedDate: string;
  capital: string;
  employees: string;
  mainBusiness: string;
  // お問い合わせ
  contactPerson: string;
  contactDepartment: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  // ファイル
  logo: File | null;
  images: File[];
  sourceDocument: File | null;
}

export default function CreatePage() {
  const [formData, setFormData] = useState<FormData>({
    // 基本情報
    category: '',
    title: '',
    subtitle: '',
    company: '',
    department: '',
    representative: '',
    companyAddress: '',
    website: '',
    releaseDate: new Date().toISOString().split('T')[0],
    // 概要
    productServiceName: '',
    overview: '',
    targetUser: '',
    marketSize: '',
    releaseSchedule: '',
    salesChannel: '',
    pricing: '',
    // 詳細
    background: '',
    productDetails: '',
    features: '',
    useCases: '',
    competitiveAdvantage: '',
    futureExpansion: '',
    // 商品情報
    specifications: '',
    technicalElements: '',
    productPricing: '',
    bundledItems: '',
    salesChannels: '',
    campaigns: '',
    // 会社情報
    companyOverview: '',
    businessDescription: '',
    establishedDate: '',
    capital: '',
    employees: '',
    mainBusiness: '',
    // お問い合わせ
    contactPerson: '',
    contactDepartment: '',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    // ファイル
    logo: null,
    images: [],
    sourceDocument: null
  });
  
  const [dragOver, setDragOver] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [generatingField, setGeneratingField] = useState<string | null>(null);
  const [textContent, setTextContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sourceDocInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const aiGenerationMutation = useMutation({
    mutationFn: generateAIContent,
    onSuccess: (data) => {
      const sections = data.content.split('\n\n');
      setFormData(prev => ({ 
        ...prev, 
        overview: data.content,
        productDetails: sections[1] || '',
        background: sections[2] || '',
        companyOverview: sections[3] || ''
      }));
      toast({
        title: "AI生成完了",
        description: "プレスリリースの内容が生成されました。",
      });
    },
    onError: () => {
      toast({
        title: "生成エラー",
        description: "AI生成に失敗しました。もう一度お試しください。",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateFieldContent = async (field: string) => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "タイトルと会社名を入力してください。",
        variant: "destructive",
      });
      return;
    }

    try {
      setGeneratingField(field);
      const response = await apiRequest('POST', '/api/ai/generate-content', {
        title: formData.title,
        company: formData.company,
        field: field,
        currentValue: (formData as any)[field]
      });
      const result = await response.json();
      
      setFormData(prev => ({
        ...prev,
        [field]: result.content
      }));
      
      toast({
        title: "AI生成完了",
        description: "内容が生成されました。",
      });
    } catch (error) {
      toast({
        title: "生成エラー",
        description: "AI生成に失敗しました。",
        variant: "destructive",
      });
    } finally {
      setGeneratingField(null);
    }
  };

  const handleAnalyzeText = async () => {
    if (!textContent.trim()) {
      toast({
        title: "入力エラー",
        description: "解析するテキストを入力してください。",
        variant: "destructive",
      });
      return;
    }

    try {
      setExtracting(true);
      console.log('テキスト解析開始');
      
      // AIを使用してテキストを解析
      const response = await apiRequest('POST', '/api/ai/analyze-document', { content: textContent });
      const result = await response.json();
      
      console.log('AI解析結果:', result);
      
      if (result.extractedData) {
        setFormData(prev => ({ ...prev, ...result.extractedData }));
        toast({
          title: "AI解析完了",
          description: "テキストからAIが各項目を自動生成しました。内容をご確認ください。",
        });
        setTextContent(''); // 解析後にテキストエリアをクリア
      } else {
        throw new Error("Failed to extract data");
      }
    } catch (error) {
      console.error("Text analysis error:", error);
      toast({
        title: "解析エラー", 
        description: "テキストの解析に失敗しました。",
        variant: "destructive",
      });
    } finally {
      setExtracting(false);
    }
  };

  const handlePreview = () => {
    // 参考フォーマットに従ったプレビュー用のHTMLコンテンツを生成
    const previewContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${formData.title || 'プレスリリース'}</title>
    <style>
        body { font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif; max-width: 800px; margin: 0 auto; padding: 30px; line-height: 1.6; background: white; }
        .page { min-height: 100vh; page-break-after: always; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; padding-bottom: 15px; border-bottom: 1px solid #ddd; }
        .logo { font-size: 14px; font-weight: bold; }
        .website { font-size: 12px; color: #666; }
        .date-company { text-align: right; font-size: 12px; line-height: 1.4; }
        .main-title { font-size: 28px; font-weight: bold; margin: 40px 0 20px 0; line-height: 1.3; }
        .subtitle { font-size: 16px; margin-bottom: 30px; color: #444; line-height: 1.5; }
        .summary { font-size: 14px; margin-bottom: 30px; padding: 15px; background: #f8f9fa; border-left: 4px solid #007bff; }
        .main-content { font-size: 14px; margin-bottom: 40px; line-height: 1.7; }
        .two-column { display: grid; grid-template-columns: 1fr 300px; gap: 30px; margin: 30px 0; align-items: start; }
        .target-market { font-size: 14px; }
        .photo-placeholder { width: 100%; min-height: 200px; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px; }
        .photo-placeholder.small { width: 200px; height: 150px; }
        .photo-placeholder.photo1 { width: 100%; aspect-ratio: 4/3; }
        .features-section { margin: 30px 0; }
        .feature-item { margin: 15px 0; padding: 10px; background: #f8f9fa; border-radius: 5px; }
        .feature-title { font-weight: bold; margin-bottom: 5px; }
        .product-overview { font-size: 14px; margin: 20px 0; }
        .company-section { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 30px 0; }
        .brand-description, .company-overview { font-size: 14px; }
        .contact-section { background: #f8f9fa; padding: 20px; margin-top: 40px; border-radius: 5px; }
        .contact-title { font-weight: bold; font-size: 16px; margin-bottom: 10px; }
        .contact-note { font-size: 12px; margin-bottom: 15px; color: #666; }
        .contact-details { font-size: 14px; line-height: 1.6; }
        .page-break { page-break-before: always; }
    </style>
</head>
<body>
    <!-- Page 1 -->
    <div class="page">
        <div class="header">
            <div>
                ${formData.logo ? 
                  `<img src="${URL.createObjectURL(formData.logo)}" alt="ロゴ" style="max-height: 40px; max-width: 150px;">` : 
                  `<div class="logo">${formData.company || 'ロゴ'}</div>`
                }
            </div>
            <div>
                <div class="website">${formData.website || 'Webアドレス'}</div>
            </div>
        </div>

        <div class="date-company">
            <div>${formData.releaseDate || 'release_date（日付）'}</div>
            <div>${formData.company || '社名・住所'}</div>
        </div>

        <div style="text-align: center; margin: 40px 0;">
            ${formData.images && formData.images.length > 0 ? 
              `<img src="${URL.createObjectURL(formData.images[0])}" alt="Photo 1" style="width: 70%; height: auto; border: 1px solid #ddd;">` :
              `<div class="photo-placeholder photo1" style="width: 70%; margin: 0 auto;">Photo 1</div>`
            }
        </div>

        <div class="main-title">${formData.title || '見出し 60'}</div>
        
        <div class="subtitle">${formData.subtitle || 'サブタイトル 100'}</div>

        <div class="summary">${formData.overview || 'summary 140'}</div>

        <div class="main-content">${formData.background || '全体概要 400'}</div>

        <div class="contact-section">
            <div class="contact-title">問い合わせ先</div>
            <div class="contact-note">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `電話：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `メール：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
    </div>

    <!-- Page 2 -->
    <div class="page page-break">
        <div class="header">
            <div>
                ${formData.logo ? 
                  `<img src="${URL.createObjectURL(formData.logo)}" alt="ロゴ" style="max-height: 40px; max-width: 150px;">` : 
                  `<div class="logo">${formData.company || 'ロゴ'}</div>`
                }
            </div>
            <div>
                <div class="website">${formData.website || 'Webアドレス'}</div>
            </div>
        </div>

        <div class="date-company">
            <div>${formData.releaseDate || 'release_date（日付）'}</div>
            <div>${formData.company || '社名・住所'}</div>
        </div>

        <div class="two-column">
            <div class="target-market">
                <h3>ターゲット・市場について</h3>
                <p>${formData.targetUser || 'ターゲット・市場について 200'}</p>
            </div>
            <div style="text-align: right;">
              ${formData.images && formData.images.length > 1 ? 
                `<img src="${URL.createObjectURL(formData.images[1])}" alt="Photo 2" style="width: 300px; height: 225px; object-fit: cover; border: 1px solid #ddd;">` :
                `<div class="photo-placeholder" style="width: 300px; height: 225px; margin-left: auto;">Photo 2</div>`
              }
            </div>
        </div>

        <div class="features-section">
            <h3>特徴について</h3>
            ${(() => {
              if (Array.isArray(formData.features)) {
                return formData.features.map((feature, index) => 
                  `<div class="feature-item">
                    <div class="feature-title">特徴${index + 1}</div>
                    <div>${feature}</div>
                  </div>`
                ).join('');
              } else if (formData.features && typeof formData.features === 'string') {
                const featuresArray = formData.features.split('\n').filter(f => f.trim());
                return featuresArray.slice(0, 3).map((feature, index) => 
                  `<div class="feature-item">
                    <div class="feature-title">特徴${index + 1}</div>
                    <div>${feature}</div>
                  </div>`
                ).join('');
              }
              return '<div class="feature-item"><div>特徴について３つ　それぞれ100</div></div>';
            })()}
        </div>

        <div style="text-align: center; margin: 30px 0;">
            ${formData.images && formData.images.length > 2 ? 
              `<img src="${URL.createObjectURL(formData.images[2])}" alt="Photo 3" style="width: 600px; max-height: 400px; object-fit: cover; border: 1px solid #ddd;">` :
              `<div class="photo-placeholder" style="width: 600px; height: 400px; margin: 0 auto;">Photo 3</div>`
            }
        </div>

        <div class="product-overview">
            <h3>製品概要</h3>
            <p>${formData.productDetails || '製品概要 140'}</p>
        </div>

        <div class="company-section">
            <div class="brand-description">
                <h3>ブランド説明</h3>
                <p>${formData.businessDescription || 'ブランド説明 200'}</p>
                <div style="text-align: center; margin: 20px 0;">
                    ${formData.images && formData.images.length > 3 ? 
                      `<img src="${URL.createObjectURL(formData.images[3])}" alt="Photo 4" style="width: 400px; max-height: 300px; object-fit: cover; border: 1px solid #ddd;">` :
                      `<div class="photo-placeholder" style="width: 400px; height: 300px; margin: 0 auto;">Photo 4</div>`
                    }
                </div>
            </div>
            <div class="company-overview">
                <h3>会社概要</h3>
                <p>${formData.companyOverview || '会社概要 200'}</p>
            </div>
        </div>

        <div class="contact-section">
            <div class="contact-title">問い合わせ先</div>
            <div class="contact-note">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `電話：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `メール：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
    </div>
</body>
</html>`;

    // 新しいウィンドウでプレビューを表示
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
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageFiles]
    }));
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
    console.log('ファイルタイプ:', file.type);
    console.log('ファイル名:', file.name);
    
    setFormData(prev => ({ ...prev, sourceDocument: file }));
    
    toast({
      title: "資料をアップロードしました",
      description: "AIが資料を解析して各項目を自動生成しています...",
    });
    
    // ファイルアップロード直後にAI解析を実行
    await extractDataFromDocument(file);
  };

  const extractDataFromDocument = async (file: File) => {
    try {
      setExtracting(true);
      console.log('ファイル解析開始:', file.name);
      
      // ファイルをテキストとして読み込み
      const text = await readFileAsText(file);
      console.log('読み込んだテキスト:', text.substring(0, 200));
      
      // ファイル内容が不十分な場合はエラーとして処理
      if (text.length < 10 || text.includes("PDFファイルからテキストを抽出中")) {
        throw new Error("ファイルからテキストを読み取れませんでした。テキストファイルまたは内容が読み取り可能なファイルをアップロードしてください。");
      }
      
      // AIを使用して文書を解析
      const response = await apiRequest('POST', '/api/ai/analyze-document', { content: text });
      const result = await response.json();
      
      console.log('AI解析結果:', result);
      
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
      // PDFファイルをサーバー側で処理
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

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      
      // ローカルワーカーを使用
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.js',
        import.meta.url,
      ).toString();
      
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      // 全ページのテキストを抽出
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + ' ';
      }
      
      console.log('PDF抽出テキスト:', fullText.substring(0, 200));
      return fullText.trim();
    } catch (error) {
      console.error('PDF text extraction error:', error);
      // PDFが読み取れない場合はファイル内容をそのまま解析に送る
      throw new Error('PDFからのテキスト抽出に失敗しました。テキストファイル(.txt)をご利用ください。');
    }
  };

  const parseDocumentContent = (content: string) => {
    const extractedData: Partial<FormData> = {};
    
    // 製品名を抽出
    const productMatch = content.match(/製品名[:：]?\s*([^\n\r]+)/i) || 
                        content.match(/サービス名[:：]?\s*([^\n\r]+)/i) ||
                        content.match(/商品名[:：]?\s*([^\n\r]+)/i);
    if (productMatch) {
      extractedData.productServiceName = productMatch[1].trim();
    }

    // 価格を抽出
    const priceMatch = content.match(/価格[:：]?\s*([^\n\r]+)/i) ||
                      content.match(/料金[:：]?\s*([^\n\r]+)/i);
    if (priceMatch) {
      extractedData.pricing = priceMatch[1].trim();
      extractedData.productPricing = priceMatch[1].trim();
    }

    // 仕様を抽出
    const specMatch = content.match(/仕様[:：]?\s*([^\n\r]+)/i) ||
                     content.match(/スペック[:：]?\s*([^\n\r]+)/i);
    if (specMatch) {
      extractedData.specifications = specMatch[1].trim();
    }

    // 特徴を抽出
    const featureMatch = content.match(/特徴[:：]?\s*([^\n\r]+)/i) ||
                        content.match(/機能[:：]?\s*([^\n\r]+)/i);
    if (featureMatch) {
      extractedData.features = featureMatch[1].trim();
    }

    // 背景を抽出
    const backgroundMatch = content.match(/背景[:：]?\s*([^\n\r]+)/i) ||
                           content.match(/目的[:：]?\s*([^\n\r]+)/i);
    if (backgroundMatch) {
      extractedData.background = backgroundMatch[1].trim();
    }

    // 会社名を抽出
    const companyMatch = content.match(/会社名[:：]?\s*([^\n\r]+)/i) ||
                        content.match(/企業名[:：]?\s*([^\n\r]+)/i);
    if (companyMatch) {
      extractedData.company = companyMatch[1].trim();
    }

    // 概要を抽出（最初の段落または概要セクション）
    const overviewMatch = content.match(/概要[:：]?\s*([^\n\r]+)/i) ||
                         content.match(/説明[:：]?\s*([^\n\r]+)/i);
    if (overviewMatch) {
      extractedData.overview = overviewMatch[1].trim();
    }

    return extractedData;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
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

  const handleAIGenerate = () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "タイトルと会社名を入力してください。",
        variant: "destructive",
      });
      return;
    }
    
    aiGenerationMutation.mutate({
      title: formData.title,
      company: formData.company
    });
  };

  const generateTextOutput = () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "必須項目を入力してください。",
        variant: "destructive",
      });
      return;
    }

    const textContent = `
${formData.title}
${formData.subtitle ? `${formData.subtitle}\n` : ''}
発表日: ${formData.releaseDate}
会社名: ${formData.company}
${formData.website ? `URL: ${formData.website}` : ''}

【概要】
${formData.overview}

【製品・サービス名】
${formData.productServiceName}

【背景】
${formData.background}

【製品・サービス詳細】
${formData.productDetails}

【特徴・強み】
${Array.isArray(formData.features) ? formData.features.join('\n') : formData.features}

${formData.specifications ? `【主な仕様】\n${formData.specifications}\n` : ''}
${formData.technicalElements ? `【技術要素】\n${formData.technicalElements}\n` : ''}
${formData.productPricing ? `【価格】\n${formData.productPricing}\n` : ''}
${formData.bundledItems ? `【同梱物】\n${formData.bundledItems}\n` : ''}
${formData.salesChannels ? `【販売経路】\n${formData.salesChannels}\n` : ''}
${formData.campaigns ? `【キャンペーン】\n${formData.campaigns}\n` : ''}

${formData.useCases ? `【活用事例・用途】\n${formData.useCases}\n` : ''}
${formData.competitiveAdvantage ? `【競合優位性】\n${formData.competitiveAdvantage}\n` : ''}
${formData.futureExpansion ? `【今後の展開】\n${formData.futureExpansion}\n` : ''}

【会社情報】
${formData.companyOverview}
${formData.businessDescription ? `事業内容: ${formData.businessDescription}` : ''}
${formData.establishedDate ? `設立: ${formData.establishedDate}` : ''}
${formData.capital ? `資本金: ${formData.capital}` : ''}
${formData.employees ? `従業員数: ${formData.employees}` : ''}

【お問い合わせ先】
${formData.contactPerson ? `担当者: ${formData.contactPerson}` : ''}
${formData.contactDepartment ? `部署: ${formData.contactDepartment}` : ''}
${formData.contactPhone ? `電話: ${formData.contactPhone}` : ''}
${formData.contactEmail ? `メール: ${formData.contactEmail}` : ''}
${formData.contactAddress ? `住所: ${formData.contactAddress}` : ''}
    `.trim();

    // テキストファイルとしてダウンロード
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${formData.company || 'プレスリリース'}_${formData.title || '無題'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "テキスト出力完了",
      description: "プレスリリースのテキストファイルをダウンロードしました。",
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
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
      // 画像をBase64に変換
      const logoBase64 = formData.logo ? await fileToBase64(formData.logo) : '';
      const imageBase64s = formData.images ? await Promise.all(
        formData.images.map(file => fileToBase64(file))
      ) : [];

      // HTML形式のドキュメントを生成（PDFと同じフォーマット）
      const htmlContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${formData.title || 'プレスリリース'}</title>
    <style>
        @page {
            margin: 15mm;
            size: A4;
        }
        body { 
            font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; 
            margin: 0; 
            padding: 20px; 
            line-height: 1.4; 
            background: white; 
            font-size: 11px;
            max-width: 800px;
            margin: 0 auto;
        }
        
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
        .header-left {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        .press-release-title {
            font-size: 16px;
            font-weight: bold;
            color: #000;
        }
        .page-info {
            font-size: 10px;
            color: #666;
        }
        .header-right {
            text-align: right;
            font-size: 9px;
            line-height: 1.3;
        }
        .website-url {
            font-size: 10px;
            margin-bottom: 5px;
        }
        .company-info {
            font-size: 9px;
            line-height: 1.2;
        }
        
        .main-title {
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin: 30px 0 20px 0;
            line-height: 1.3;
            border: 2px solid #000;
            padding: 15px;
        }
        
        .subtitle {
            font-size: 14px;
            text-align: center;
            margin-bottom: 30px;
            font-weight: bold;
        }
        
        .overview-section {
            margin: 30px 0;
            padding: 15px;
            background: #f9f9f9;
            border-left: 4px solid #000;
        }
        
        .section-title {
            font-size: 14px;
            font-weight: bold;
            margin: 20px 0 10px 0;
            padding: 5px 0;
            border-bottom: 1px solid #000;
        }
        
        .feature-box {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #ccc;
            background: #f9f9f9;
        }
        
        .feature-title {
            font-weight: bold;
            margin-bottom: 8px;
            font-size: 12px;
        }
        
        .product-specs {
            border: 2px solid #000;
            padding: 20px;
            margin: 30px 0;
            background: #f9f9f9;
        }
        
        .specs-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .specs-grid {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 10px 20px;
            font-size: 11px;
        }
        
        .specs-label {
            font-weight: bold;
            white-space: nowrap;
        }
        
        .company-box {
            border: 2px solid #000;
            padding: 20px;
            margin: 30px 0;
            background: #f9f9f9;
        }
        
        .company-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .contact-section {
            border-top: 2px solid #000;
            padding-top: 15px;
            margin-top: 40px;
            font-size: 10px;
        }
        
        .contact-title {
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .contact-details {
            line-height: 1.4;
        }
        
        .page-break {
            page-break-before: always;
            margin-top: 50px;
        }
        
        .two-column {
            display: grid;
            grid-template-columns: 1fr 300px;
            gap: 30px;
            margin: 30px 0;
            align-items: start;
        }
        
        .image-right {
            width: 250px;
            height: 180px;
            border: 1px solid #ccc;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-left">
            <div class="press-release-title">Press Release</div>
            <div class="page-info">${formData.releaseDate || '2025.5'} | 1 / 3</div>
        </div>
        <div class="header-right">
            <div class="website-url">${formData.website || 'https://company.com/'}</div>
            <div class="company-info">
                ${formData.company || '会社名'}<br>
                ${formData.companyAddress || '住所'}
            </div>
        </div>
    </div>

    ${imageBase64s.length > 0 ? 
      `<div style="text-align: center; margin: 20px 0;">
        <img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 400px; height: auto; border: 1px solid #ddd;">
      </div>` :
      `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0; font-size: 11px; color: #666;">製品画像</div>`
    }

    <div class="main-title">${formData.title || 'プレスリリースタイトル'}</div>
    
    <div class="subtitle">${formData.subtitle || formData.productServiceName || 'サブタイトル'}</div>

    <div class="overview-section">
        ${formData.overview || 'プレスリリースの概要文がここに入ります。'}
    </div>

    <div class="two-column">
        <div>
            <div class="section-title">背景・開発経緯</div>
            <p>${formData.background || '開発の背景や経緯について説明します。'}</p>
        </div>
        <div>
          ${imageBase64s.length > 1 ? 
            `<img src="${imageBase64s[1]}" alt="画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
            `<div class="image-right">画像</div>`
          }
        </div>
    </div>

    <div class="contact-section">
        <div class="contact-title">本リリースに関するお問い合わせ▷</div>
        <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
        <div class="contact-details">
            ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
            ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
            ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
            ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
            ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
        </div>
    </div>

    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
                <div class="page-info">${formData.releaseDate || '2025.5'} | 2 / 3</div>
            </div>
            <div class="header-right">
                <div class="website-url">${formData.website || 'https://company.com/'}</div>
                <div class="company-info">
                    ${formData.company || '会社名'}<br>
                    ${formData.companyAddress || '住所'}
                </div>
            </div>
        </div>

        <div class="section-title">製品の特徴</div>

        ${(() => {
          if (Array.isArray(formData.features)) {
            return formData.features.map((feature, index) => 
              `<div class="feature-box">
                <div class="feature-title">特徴${index + 1}</div>
                <div>${feature}</div>
              </div>`
            ).join('');
          } else if (formData.features && typeof formData.features === 'string') {
            const featuresArray = formData.features.split('\n').filter(f => f.trim());
            return featuresArray.slice(0, 3).map((feature, index) => 
              `<div class="feature-box">
                <div class="feature-title">特徴${index + 1}</div>
                <div>${feature}</div>
              </div>`
            ).join('');
          }
          return '<div class="feature-box"><div class="feature-title">製品特徴</div><div>製品の主な特徴について説明します。</div></div>';
        })()}

        ${imageBase64s.length > 2 ? 
          `<div style="text-align: center; margin: 20px 0;">
            <img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;">
          </div>` :
          `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0; font-size: 11px; color: #666;">画像3</div>`
        }

        <div class="contact-section">
            <div class="contact-title">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
    </div>

    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
                <div class="page-info">${formData.releaseDate || '2025.5'} | 3 / 3</div>
            </div>
            <div class="header-right">
                <div class="website-url">${formData.website || 'https://company.com/'}</div>
                <div class="company-info">
                    ${formData.company || '会社名'}<br>
                    ${formData.companyAddress || '住所'}
                </div>
            </div>
        </div>

        <div class="product-specs">
            <div class="specs-title">商品概要</div>
            <div class="specs-grid">
                <div class="specs-label">□ 製品名</div>
                <div>${formData.productServiceName || formData.title || '製品名'}</div>
                <div class="specs-label">□ 価格</div>
                <div>${formData.pricing || '価格情報'}</div>
                <div class="specs-label">□ 仕様</div>
                <div>${formData.specifications || '製品仕様'}</div>
                <div class="specs-label">□ 詳細</div>
                <div>${formData.productDetails || '製品詳細'}</div>
            </div>
        </div>

        <div class="company-box">
            <div class="company-title">会社概要</div>
            <div style="margin-bottom: 15px;">
                <strong>${formData.company || '会社名'}</strong>
            </div>
            <div class="specs-grid">
                <div class="specs-label">代表取締役</div>
                <div>${formData.representative || '代表者名'}</div>
                <div class="specs-label">所在地</div>
                <div>${formData.companyAddress || '会社住所'}</div>
                <div class="specs-label">TEL</div>
                <div>${formData.contactPhone || '電話番号'}</div>
                <div class="specs-label">設立</div>
                <div>${formData.establishedDate || '設立年'}</div>
                <div class="specs-label">事業内容</div>
                <div>${formData.businessDescription || '事業内容'}</div>
                <div class="specs-label">URL</div>
                <div>${formData.website || 'https://company.com/'}</div>
            </div>
            <div style="margin-top: 15px; font-size: 10px; line-height: 1.5;">
                ${formData.companyOverview || '会社の詳細説明がここに入ります。'}
            </div>
        </div>

        <div class="contact-section">
            <div class="contact-title">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
                ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
                ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
                ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
                ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
            </div>
        </div>
    </div>
</body>
</html>`;

      const element = document.createElement('a');
      const file = new Blob([htmlContent], { type: 'text/html' });
      element.href = URL.createObjectURL(file);
      element.download = `${formData.title || 'プレスリリース'}.html`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      toast({
        title: "HTML出力完了",
        description: "プレスリリースのHTMLドキュメントをダウンロードしました。",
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
      // 画像をBase64に変換
      const logoBase64 = formData.logo ? await fileToBase64(formData.logo) : '';
      const imageBase64s = formData.images ? await Promise.all(
        formData.images.map(file => fileToBase64(file))
      ) : [];

      // PDFと同じフォーマットでプレビューHTML生成
      const previewContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>プレビュー - ${formData.title}</title>
    <style>
        body { 
            font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; 
            margin: 0; 
            padding: 20px; 
            line-height: 1.4; 
            background: white; 
            font-size: 11px;
            max-width: 800px;
            margin: 0 auto;
        }
        
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
        .press-release-title {
            font-size: 16px;
            font-weight: bold;
            color: #000;
        }
        .header-right {
            text-align: right;
            font-size: 9px;
            line-height: 1.3;
        }
        
        .main-title {
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin: 30px 0 20px 0;
            line-height: 1.3;
            border: 2px solid #000;
            padding: 15px;
        }
        
        .subtitle {
            font-size: 14px;
            text-align: center;
            margin-bottom: 30px;
            font-weight: bold;
        }
        
        .overview-section {
            margin: 30px 0;
            padding: 15px;
            background: #f9f9f9;
            border-left: 4px solid #000;
        }
        
        .section-title {
            font-size: 14px;
            font-weight: bold;
            margin: 20px 0 10px 0;
            padding: 5px 0;
            border-bottom: 1px solid #000;
        }
        
        .feature-box {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #ccc;
            background: #f9f9f9;
        }
        
        .contact-section {
            border-top: 2px solid #000;
            padding-top: 15px;
            margin-top: 40px;
            font-size: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="press-release-title">Press Release</div>
        <div class="header-right">
            <div>${formData.website || 'https://company.com/'}</div>
            <div>
                ${formData.company || '会社名'}<br>
                ${formData.companyAddress || '住所'}
            </div>
        </div>
    </div>

    ${imageBase64s.length > 0 ? 
      `<div style="text-align: center; margin: 20px 0;">
        <img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 400px; height: auto; border: 1px solid #ddd;">
      </div>` :
      `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0;">製品画像</div>`
    }

    <div class="main-title">${formData.title || 'プレスリリースタイトル'}</div>
    
    <div class="subtitle">${formData.subtitle || formData.productServiceName || 'サブタイトル'}</div>

    <div class="overview-section">
        ${formData.overview || 'プレスリリースの概要文がここに入ります。'}
    </div>

    <div class="section-title">背景・開発経緯</div>
    <p>${formData.background || '開発の背景や経緯について説明します。'}</p>

    <div class="contact-section">
        <div><strong>本リリースに関するお問い合わせ▷</strong></div>
        <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
        <div>
            ${formData.contactPerson ? `担当者：${formData.contactPerson}<br>` : ''}
            ${formData.contactDepartment ? `部署：${formData.contactDepartment}<br>` : ''}
            ${formData.contactPhone ? `TEL：${formData.contactPhone}<br>` : ''}
            ${formData.contactEmail ? `E-mail：${formData.contactEmail}<br>` : ''}
            ${formData.contactAddress ? `住所：${formData.contactAddress}` : ''}
        </div>
    </div>
</body>
</html>`;

      // 新しいウィンドウでプレビューを表示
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
    <div class="header">
        <div class="title">${formData.title}</div>
        ${formData.subtitle ? `<div class="subtitle">${formData.subtitle}</div>` : ''}
        <div class="meta-info">
            発表日: ${formData.releaseDate} | ${formData.company}
            ${formData.website ? ` | <a href="${formData.website}">${formData.website}</a>` : ''}
        </div>
    </div>

    <div class="section">
        <div class="section-title">概要</div>
        <div class="content">${formData.overview.replace(/\n/g, '<br>')}</div>
    </div>

    ${formData.productServiceName ? `
    <div class="section">
        <div class="section-title">製品・サービス名</div>
        <div class="content">${formData.productServiceName}</div>
    </div>
    ` : ''}

    ${formData.background ? `
    <div class="section">
        <div class="section-title">背景</div>
        <div class="content">${formData.background.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${formData.productDetails ? `
    <div class="section">
        <div class="section-title">製品・サービス詳細</div>
        <div class="content">${formData.productDetails.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${formData.features ? `
    <div class="section">
        <div class="section-title">特徴・強み</div>
        <div class="content">${Array.isArray(formData.features) ? formData.features.join('<br>') : (typeof formData.features === 'string' ? formData.features.replace(/\n/g, '<br>') : formData.features)}</div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">商品情報</div>
        <div class="grid">
            ${formData.specifications ? `<div class="grid-item"><strong>主な仕様:</strong><br>${formData.specifications}</div>` : ''}
            ${formData.technicalElements ? `<div class="grid-item"><strong>技術要素:</strong><br>${formData.technicalElements}</div>` : ''}
            ${formData.productPricing ? `<div class="grid-item"><strong>価格:</strong><br>${formData.productPricing}</div>` : ''}
            ${formData.bundledItems ? `<div class="grid-item"><strong>同梱物:</strong><br>${formData.bundledItems}</div>` : ''}
            ${formData.salesChannels ? `<div class="grid-item"><strong>販売経路:</strong><br>${formData.salesChannels}</div>` : ''}
            ${formData.campaigns ? `<div class="grid-item"><strong>キャンペーン:</strong><br>${formData.campaigns}</div>` : ''}
        </div>
    </div>

    ${formData.useCases ? `
    <div class="section">
        <div class="section-title">活用事例・用途</div>
        <div class="content">${formData.useCases.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${formData.competitiveAdvantage ? `
    <div class="section">
        <div class="section-title">競合優位性</div>
        <div class="content">${formData.competitiveAdvantage.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${formData.futureExpansion ? `
    <div class="section">
        <div class="section-title">今後の展開</div>
        <div class="content">${formData.futureExpansion.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">会社情報</div>
        <div class="content">${formData.companyOverview.replace(/\n/g, '<br>')}</div>
        ${formData.businessDescription || formData.establishedDate || formData.capital || formData.employees ? `
        <div class="grid">
            ${formData.businessDescription ? `<div class="grid-item"><strong>事業内容:</strong><br>${formData.businessDescription}</div>` : ''}
            ${formData.establishedDate ? `<div class="grid-item"><strong>設立:</strong><br>${formData.establishedDate}</div>` : ''}
            ${formData.capital ? `<div class="grid-item"><strong>資本金:</strong><br>${formData.capital}</div>` : ''}
            ${formData.employees ? `<div class="grid-item"><strong>従業員数:</strong><br>${formData.employees}</div>` : ''}
        </div>
        ` : ''}
    </div>

    <div class="contact-info">
        <div class="section-title">お問い合わせ先</div>
        <div class="content">
            取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。
        </div>
        <div class="grid">
            ${formData.contactPerson ? `<div><strong>担当者:</strong> ${formData.contactPerson}</div>` : ''}
            ${formData.contactDepartment ? `<div><strong>部署:</strong> ${formData.contactDepartment}</div>` : ''}
            ${formData.contactPhone ? `<div><strong>電話:</strong> ${formData.contactPhone}</div>` : ''}
            ${formData.contactEmail ? `<div><strong>メール:</strong> ${formData.contactEmail}</div>` : ''}
            ${formData.contactAddress ? `<div><strong>住所:</strong> ${formData.contactAddress}</div>` : ''}
        </div>
    </div>
</body>
</html>
    `;

    // HTMLファイルとしてダウンロード
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${formData.company || 'プレスリリース'}_${formData.title || '無題'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "ドキュメント出力完了",
      description: "プレスリリースのHTMLドキュメントをダウンロードしました。",
    });
  };

  const handlePDFGenerate = () => {
    if (!formData.title || !formData.company) {
      toast({
        title: "入力エラー",
        description: "必須項目を入力してください。",
        variant: "destructive",
      });
      return;
    }

    try {
      generatePDF(formData);
      toast({
        title: "PDF生成完了",
        description: "プレスリリースのPDFが生成されました。",
      });
    } catch (error) {
      toast({
        title: "PDF生成エラー",
        description: "PDF生成に失敗しました。",
        variant: "destructive",
      });
    }
  };

  const autoFillSample = () => {
    setFormData({
      // 基本情報
      category: '新製品・新サービス',
      title: '革新的なAI搭載スマートウォッチ「FutureWatch Pro」を発表',
      subtitle: '次世代ヘルスケア機能と5G対応で、ウェアラブル市場に新たな価値を提供',
      company: '株式会社テックイノベーション',
      department: '企画開発部',
      representative: '代表取締役社長 山田太郎',
      companyAddress: '東京都渋谷区道玄坂1-2-3 テックビル10F',
      website: 'https://tech-innovation.co.jp',
      releaseDate: new Date().toISOString().split('T')[0],
      // 概要
      productServiceName: 'FutureWatch Pro',
      overview: '「FutureWatch Pro」は、AI搭載の次世代スマートウォッチです。24時間365日のヘルスモニタリング、リアルタイム健康分析、緊急時自動通報機能を備えた革新的なウェアラブルデバイスです。',
      targetUser: 'ヘルスケア意識の高い30-60代のビジネスパーソンとアクティブシニア層',
      marketSize: '国内ウェアラブルデバイス市場（約1,200億円）、年成長率15%',
      releaseSchedule: '2024年春発売予定、予約受付開始は2024年2月',
      salesChannel: '直販サイト、家電量販店、Apple Store、Amazon等のECモール',
      pricing: '標準価格：79,800円（税込）、早期予約特価：69,800円（税込）',
      // 詳細
      background: 'コロナ禍を経て健康管理への関心が高まる中、従来のスマートウォッチでは十分でない医療レベルの継続的なヘルスモニタリングへのニーズが高まっています。',
      productDetails: '46mmケースサイズ、IP68防水・防塵、7日間バッテリー、5G対応、AI健康分析エンジン搭載、専用アプリとの連携機能',
      features: '①AI搭載ヘルスケア機能：心拍数、血圧、血中酸素濃度、睡眠の質を24時間モニタリング ②5G高速通信：リアルタイムデータ同期と緊急通報 ③7日間バッテリー：独自省電力技術',
      useCases: '日常の健康管理、スポーツ時のパフォーマンス測定、高齢者の見守り、企業の健康経営支援、医療機関での患者モニタリング',
      competitiveAdvantage: '医療機器レベルの精度、AI による個人最適化、5G通信によるリアルタイム性、7日間の長時間バッテリー',
      futureExpansion: '医療機関との連携強化、企業向けヘルスケアソリューション、海外展開（アジア・北米市場）',
      // 商品情報
      specifications: 'サイズ：46mm×14mm、重量：45g、材質：チタン合金ケース、シリコンバンド、色：ブラック/シルバー/ローズゴールド',
      technicalElements: '特許出願中：独自省電力技術、医療機器認証（取得予定）、5G通信認証取得済み',
      productPricing: '標準価格：79,800円（税込）、プレミアムモデル：98,800円（税込）',
      bundledItems: '本体、専用充電ケーブル、取扱説明書、専用アプリ（iOS/Android対応）、1年保証',
      salesChannels: '公式オンラインストア、家電量販店（ヨドバシ、ビックカメラ等）、Apple Store、Amazon、楽天市場',
      campaigns: '早期予約キャンペーン：69,800円（発売1ヶ月前まで）、学割：10%OFF、健康診断連携サービス3ヶ月無料',
      // 会社情報
      companyOverview: '株式会社テックイノベーションは2018年に設立されたテクノロジーベンチャー企業です。AI・IoT・5G技術を核とした製品開発を行っています。',
      businessDescription: 'ヘルスケア、スマートホーム、モビリティ分野で革新的なソリューションを提供',
      establishedDate: '2018年4月1日',
      capital: '15億円',
      employees: '120名',
      mainBusiness: 'AIヘルスケアデバイスの企画・開発・販売、IoTソリューション事業',
      // お問い合わせ
      contactPerson: '田中一郎',
      contactDepartment: '広報・IR部',
      contactPhone: '03-1234-5678',
      contactEmail: 'press@tech-innovation.co.jp',
      contactAddress: '東京都渋谷区道玄坂1-2-3 テックビル10F',
      // ファイル
      logo: null,
      images: [],
      sourceDocument: null
    });
    toast({
      title: "サンプルデータを入力しました",
      description: "各項目を編集してカスタマイズしてください。",
    });
  };

  return (
    <div className="fade-in py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="flex items-center text-3xl">
                <Edit className="w-8 h-8 text-blue-600 mr-3" />
                プレスリリース作成
              </CardTitle>
              <Button
                onClick={autoFillSample}
                variant="outline"
                className="text-sm"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                サンプル入力
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* 資料アップロード */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">元資料アップロード</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">製品資料・企画書</Label>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-600 transition-colors"
                    onClick={() => sourceDocInputRef.current?.click()}
                  >
                    {formData.sourceDocument ? (
                      <div className="relative">
                        <div className="flex items-center justify-center">
                          <FileUp className="w-8 h-8 text-blue-600 mr-2" />
                          <span className="text-sm text-gray-700">{formData.sourceDocument.name}</span>
                        </div>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSourceDocument();
                          }}
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 w-6 h-6"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <FileUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 mb-1">資料をアップロード</p>
                        <p className="text-sm text-gray-500">PDF, Word, テキストファイル</p>
                      </>
                    )}
                    <input
                      ref={sourceDocInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                      onChange={(e) => handleSourceDocumentUpload(e.target.files)}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    アップロードした資料から自動で情報を抽出し、各項目に入力します<br/>
                    <span className="text-red-600 font-medium">※エラーが表示されたときはリロードしてください。</span>
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">または、資料の内容を直接入力</Label>
                  <Textarea
                    placeholder="PDFの内容をコピー&ペーストしてください..."
                    rows={6}
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    className="mb-3"
                  />
                  <Button
                    onClick={handleAnalyzeText}
                    variant="outline"
                    className="w-full mb-3"
                    disabled={extracting || !textContent.trim()}
                  >
                    {extracting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        AI解析中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        テキストを解析
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleAIGenerate}
                    disabled={aiGenerationMutation.isPending}
                    size="lg"
                    className="w-full"
                  >
                    {aiGenerationMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        AI生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        AI不足項目補完
                      </>
                    )}
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    テキスト内容をAIが解析して各項目を自動生成します<br/>
                    <span className="text-red-600 font-medium">※エラーが表示されたときはリロードしてください。</span>
                  </p>
                </div>
              </div>
            </div>

            {/* 基本情報 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">基本情報</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">
                    種別 <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="プレスリリースの種別を選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="新製品・新サービス">新製品・新サービス</SelectItem>
                      <SelectItem value="業務提携・協業">業務提携・協業</SelectItem>
                      <SelectItem value="人事・組織">人事・組織</SelectItem>
                      <SelectItem value="財務・業績">財務・業績</SelectItem>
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
                  <Label htmlFor="department">部署名</Label>
                  <Input
                    id="department"
                    placeholder="企画開発部"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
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
            </div>

            {/* 概要 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">概要</h2>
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
                  <Label htmlFor="targetUser">ターゲットユーザー</Label>
                  <Input
                    id="targetUser"
                    placeholder="想定するユーザー層"
                    value={formData.targetUser}
                    onChange={(e) => handleInputChange('targetUser', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="marketSize">市場規模・成長性</Label>
                  <Input
                    id="marketSize"
                    placeholder="対象市場の規模や成長性"
                    value={formData.marketSize}
                    onChange={(e) => handleInputChange('marketSize', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="releaseSchedule">
                    リリース予定 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="releaseSchedule"
                    placeholder="発売・開始予定時期"
                    value={formData.releaseSchedule}
                    onChange={(e) => handleInputChange('releaseSchedule', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="salesChannel">販売チャネル</Label>
                  <Input
                    id="salesChannel"
                    placeholder="販売方法・チャネル"
                    value={formData.salesChannel}
                    onChange={(e) => handleInputChange('salesChannel', e.target.value)}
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
                    概要（80文字以内） <span className="text-red-500">*</span>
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
                  placeholder="製品・サービスの概要説明"
                  maxLength={80}
                  rows={3}
                  value={formData.overview}
                  onChange={(e) => handleInputChange('overview', e.target.value)}
                />
                <div className="text-sm text-gray-500 mt-1">{formData.overview.length}/80文字</div>
              </div>
            </div>

            {/* 詳細 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">詳細</h2>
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
                    placeholder="開発・提供の背景"
                    maxLength={200}
                    rows={3}
                    value={formData.background}
                    onChange={(e) => handleInputChange('background', e.target.value)}
                  />
                  <div className="text-sm text-gray-500 mt-1">{formData.background.length}/200文字</div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="productDetails">
                      製品・サービス詳細 <span className="text-red-500">*</span>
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
                    placeholder="詳細な機能・仕様"
                    rows={4}
                    value={formData.productDetails}
                    onChange={(e) => handleInputChange('productDetails', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="features">
                    特徴・強み <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="features"
                    placeholder="主要な特徴や競合優位性"
                    rows={3}
                    value={formData.features}
                    onChange={(e) => handleInputChange('features', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="useCases">活用事例・用途</Label>
                  <Textarea
                    id="useCases"
                    placeholder="想定される使用シーン"
                    rows={3}
                    value={formData.useCases}
                    onChange={(e) => handleInputChange('useCases', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="competitiveAdvantage">競合優位性</Label>
                  <Textarea
                    id="competitiveAdvantage"
                    placeholder="他社製品との差別化ポイント"
                    rows={3}
                    value={formData.competitiveAdvantage}
                    onChange={(e) => handleInputChange('competitiveAdvantage', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="futureExpansion">今後の展開</Label>
                  <Textarea
                    id="futureExpansion"
                    placeholder="将来的な計画や展望"
                    rows={3}
                    value={formData.futureExpansion}
                    onChange={(e) => handleInputChange('futureExpansion', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* 商品情報 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">商品情報</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="specifications">主な仕様 (サイズ/材質/色など)</Label>
                  <Textarea
                    id="specifications"
                    placeholder="サイズ：○○、重量：○○、材質：○○、色：○○"
                    rows={3}
                    value={formData.specifications}
                    onChange={(e) => handleInputChange('specifications', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="technicalElements">技術要素 (特許/認証など)</Label>
                  <Textarea
                    id="technicalElements"
                    placeholder="特許情報、認証、技術的な強み"
                    rows={3}
                    value={formData.technicalElements}
                    onChange={(e) => handleInputChange('technicalElements', e.target.value)}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productPricing">価格</Label>
                    <Input
                      id="productPricing"
                      placeholder="標準価格：○○円（税込）"
                      value={formData.productPricing}
                      onChange={(e) => handleInputChange('productPricing', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="bundledItems">同梱物</Label>
                    <Input
                      id="bundledItems"
                      placeholder="本体、付属品、保証書など"
                      value={formData.bundledItems}
                      onChange={(e) => handleInputChange('bundledItems', e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="salesChannels">販売経路</Label>
                  <Textarea
                    id="salesChannels"
                    placeholder="販売店、ECサイト、直販など"
                    rows={2}
                    value={formData.salesChannels}
                    onChange={(e) => handleInputChange('salesChannels', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="campaigns">キャンペーン</Label>
                  <Textarea
                    id="campaigns"
                    placeholder="発売記念キャンペーン、特典など"
                    rows={3}
                    value={formData.campaigns}
                    onChange={(e) => handleInputChange('campaigns', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* 会社情報 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">会社情報</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="establishedDate">設立年月日</Label>
                  <Input
                    id="establishedDate"
                    placeholder="2018年4月1日"
                    value={formData.establishedDate}
                    onChange={(e) => handleInputChange('establishedDate', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="capital">資本金</Label>
                  <Input
                    id="capital"
                    placeholder="1億円"
                    value={formData.capital}
                    onChange={(e) => handleInputChange('capital', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="employees">従業員数</Label>
                  <Input
                    id="employees"
                    placeholder="100名"
                    value={formData.employees}
                    onChange={(e) => handleInputChange('employees', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="mainBusiness">主要事業</Label>
                  <Input
                    id="mainBusiness"
                    placeholder="主な事業内容"
                    value={formData.mainBusiness}
                    onChange={(e) => handleInputChange('mainBusiness', e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="companyOverview">会社概要</Label>
                  <Textarea
                    id="companyOverview"
                    placeholder="会社の概要説明"
                    rows={3}
                    value={formData.companyOverview}
                    onChange={(e) => handleInputChange('companyOverview', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="businessDescription">事業内容</Label>
                  <Textarea
                    id="businessDescription"
                    placeholder="詳細な事業内容"
                    rows={3}
                    value={formData.businessDescription}
                    onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* ロゴ・画像アップロード */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">ロゴ・画像</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <Label className="text-sm font-medium mb-2 block">ロゴアップロード</Label>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-600 transition-colors"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {formData.logo ? (
                      <div className="relative">
                        <img
                          src={URL.createObjectURL(formData.logo)}
                          alt="Company Logo"
                          className="max-h-20 mx-auto"
                        />
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeLogo();
                          }}
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 w-6 h-6"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600">ロゴをアップロード</p>
                      </>
                    )}
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleLogoUpload(e.target.files)}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">画像アップロード</Label>
                  <div
                    className={`upload-zone rounded-lg p-6 text-center cursor-pointer ${
                      dragOver ? 'dragover' : ''
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 mb-1">
                      画像をドラッグ&ドロップ
                    </p>
                    <p className="text-sm text-gray-500">
                      JPEG, PNG (最大 10MB)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                  </div>
                  
                  {formData.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {formData.images.map((file, index) => (
                        <div key={index} className="relative bg-gray-100 rounded-lg p-2">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="w-full h-16 object-cover rounded"
                          />
                          <Button
                            onClick={() => removeImage(index)}
                            variant="destructive"
                            size="icon"
                            className="absolute -top-1 -right-1 w-5 h-5"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                          <p className="text-xs text-gray-600 mt-1 truncate">Photo {index + 1}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* お問い合わせ先 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">お問い合わせ先</h2>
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
                    placeholder="広報・IR部"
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
            </div>

            {/* アクションボタン */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t">
              <Button variant="outline">
                <Save className="w-4 h-4 mr-2" />
                下書き保存
              </Button>
              <Button onClick={handlePreview} variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                プレビュー
              </Button>
              <Button onClick={generateTextOutput} variant="outline">
                <Type className="w-4 h-4 mr-2" />
                テキスト出力
              </Button>
              <Button onClick={generateDocumentOutput} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                ドキュメント出力
              </Button>
              <Button onClick={handlePDFGenerate}>
                <FileText className="w-4 h-4 mr-2" />
                PDF生成
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}