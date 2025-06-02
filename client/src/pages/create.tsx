import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";
import { generateAIContent } from "@/lib/ai-service";
import { Edit, Save, Eye, FileText, Upload, Sparkles, Loader2, X, Image as ImageIcon } from "lucide-react";

interface FormData {
  // Basic info
  title: string;
  subtitle: string;
  company: string;
  companyAddress: string;
  website: string;
  releaseDate: string;
  // Content sections  
  summary: string;
  overview: string;
  targetMarket: string;
  feature1: string;
  feature2: string;
  feature3: string;
  productOverview: string;
  brandDescription: string;
  companyDescription: string;
  // Contact info
  contactPerson: string;
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  // Files
  logo: File | null;
  images: File[];
}

export default function CreatePage() {
  const [formData, setFormData] = useState<FormData>({
    // Basic info
    title: '',
    subtitle: '',
    company: '',
    companyAddress: '',
    website: '',
    releaseDate: new Date().toISOString().split('T')[0],
    // Content sections
    summary: '',
    overview: '',
    targetMarket: '',
    feature1: '',
    feature2: '',
    feature3: '',
    productOverview: '',
    brandDescription: '',
    companyDescription: '',
    // Contact info
    contactPerson: '',
    contactAddress: '',
    contactPhone: '',
    contactEmail: '',
    // Files
    logo: null,
    images: []
  });
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const aiGenerationMutation = useMutation({
    mutationFn: generateAIContent,
    onSuccess: (data) => {
      const sections = data.content.split('\n\n');
      setFormData(prev => ({ 
        ...prev, 
        overview: data.content,
        summary: sections[0] || data.content.substring(0, 140),
        productOverview: sections[1] || '',
        brandDescription: sections[2] || '',
        companyDescription: sections[3] || ''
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
      const pdfData = {
        title: formData.title,
        company: formData.company,
        date: formData.releaseDate,
        content: formData.overview || formData.summary || '',
        contact: formData.contactEmail || formData.contactPerson || ''
      };
      generatePDF(pdfData);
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
      title: '革新的なAI搭載スマートウォッチ「FutureWatch Pro」を発表',
      subtitle: '次世代ヘルスケア機能と5G対応で、ウェアラブル市場に新たな価値を提供',
      company: '株式会社テックイノベーション',
      companyAddress: '東京都渋谷区道玄坂1-2-3 テックビル10F',
      website: 'https://tech-innovation.co.jp',
      releaseDate: new Date().toISOString().split('T')[0],
      summary: '株式会社テックイノベーションは、AI搭載の次世代スマートウォッチ「FutureWatch Pro」を2024年春に発売することを発表いたします。本製品は、独自開発のヘルスケアAIと5G通信機能を搭載し、従来のウェアラブルデバイスを大きく上回る機能性と利便性を実現します。',
      overview: '「FutureWatch Pro」は、24時間365日のヘルスモニタリング、リアルタイム健康分析、緊急時自動通報機能を備えた革新的なスマートウォッチです。独自開発のAIアルゴリズムにより、ユーザーの健康状態を継続的に分析し、個人に最適化された健康アドバイスを提供します。また、5G対応により高速データ通信が可能で、クラウド上の医療データベースとのリアルタイム連携を実現しています。',
      targetMarket: 'ヘルスケア意識の高い30-60代のビジネスパーソンとアクティブシニア層をメインターゲットとし、年間50万台の販売を目指します。特に企業の健康経営促進や医療機関での活用も視野に入れています。',
      feature1: 'AI搭載ヘルスケア機能：心拍数、血圧、血中酸素濃度、睡眠の質を24時間モニタリングし、AIが健康状態を分析・アドバイス',
      feature2: '5G高速通信：リアルタイムでのデータ同期と緊急時の即座な通報機能により、安心・安全をサポート',
      feature3: '7日間バッテリー：独自の省電力技術により、一度の充電で最大7日間の連続使用が可能',
      productOverview: '「FutureWatch Pro」は、46mmケースサイズで男女問わず使いやすいデザインを採用。防水・防塵性能（IP68）により、スポーツや日常生活での使用にも最適です。専用アプリとの連携により、詳細な健康データの管理と家族間での共有も可能です。',
      brandDescription: 'テックイノベーションは「Technology for Better Life」をミッションに掲げ、最先端技術を活用した革新的なプロダクトを通じて、人々の生活の質向上に貢献しています。今回の「FutureWatch Pro」も、このミッションに基づき開発された次世代ウェアラブルデバイスです。',
      companyDescription: '株式会社テックイノベーションは2018年に設立されたテクノロジーベンチャー企業です。AI・IoT・5G技術を核とした製品開発を行い、ヘルスケア、スマートホーム、モビリティ分野で革新的なソリューションを提供しています。',
      contactPerson: '広報担当：田中一郎',
      contactAddress: '東京都渋谷区道玄坂1-2-3 テックビル10F',
      contactPhone: '03-1234-5678',
      contactEmail: 'press@tech-innovation.co.jp',
      logo: null,
      images: []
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
            {/* ヘッダー情報 */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-2">基本情報</h2>
                <div className="space-y-4">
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
                    <Label htmlFor="companyAddress">会社住所</Label>
                    <Input
                      id="companyAddress"
                      placeholder="東京都渋谷区..."
                      value={formData.companyAddress}
                      onChange={(e) => handleInputChange('companyAddress', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Webサイト</Label>
                    <Input
                      id="website"
                      placeholder="https://company.com"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="releaseDate">発表日</Label>
                    <Input
                      id="releaseDate"
                      type="date"
                      value={formData.releaseDate}
                      onChange={(e) => handleInputChange('releaseDate', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-2">ロゴアップロード</h2>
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
            </div>

            {/* メインコンテンツ */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2">プレスリリース内容</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">
                    見出し（60文字以内） <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="革新的な新製品を発表"
                    maxLength={60}
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.title.length}/60文字</p>
                </div>
                <div>
                  <Label htmlFor="subtitle">サブタイトル（100文字以内）</Label>
                  <Input
                    id="subtitle"
                    placeholder="製品の特徴や価値を簡潔に"
                    maxLength={100}
                    value={formData.subtitle}
                    onChange={(e) => handleInputChange('subtitle', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.subtitle.length}/100文字</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label htmlFor="summary">サマリー（140文字以内）</Label>
                  <Button
                    onClick={handleAIGenerate}
                    disabled={aiGenerationMutation.isPending}
                    size="sm"
                  >
                    {aiGenerationMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        AI生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        AI自動生成
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="summary"
                  placeholder="プレスリリースの要約"
                  maxLength={140}
                  rows={3}
                  value={formData.summary}
                  onChange={(e) => handleInputChange('summary', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">{formData.summary.length}/140文字</p>
              </div>

              <div>
                <Label htmlFor="overview">全体概要（400文字以内）</Label>
                <Textarea
                  id="overview"
                  placeholder="製品・サービスの詳細な説明"
                  maxLength={400}
                  rows={5}
                  value={formData.overview}
                  onChange={(e) => handleInputChange('overview', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">{formData.overview.length}/400文字</p>
              </div>

              <div>
                <Label htmlFor="targetMarket">ターゲット・市場について（200文字以内）</Label>
                <Textarea
                  id="targetMarket"
                  placeholder="対象となる市場やユーザー層について"
                  maxLength={200}
                  rows={3}
                  value={formData.targetMarket}
                  onChange={(e) => handleInputChange('targetMarket', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">{formData.targetMarket.length}/200文字</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="feature1">特徴1（100文字以内）</Label>
                  <Textarea
                    id="feature1"
                    placeholder="主要な特徴・メリット1"
                    maxLength={100}
                    rows={3}
                    value={formData.feature1}
                    onChange={(e) => handleInputChange('feature1', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.feature1.length}/100文字</p>
                </div>
                <div>
                  <Label htmlFor="feature2">特徴2（100文字以内）</Label>
                  <Textarea
                    id="feature2"
                    placeholder="主要な特徴・メリット2"
                    maxLength={100}
                    rows={3}
                    value={formData.feature2}
                    onChange={(e) => handleInputChange('feature2', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.feature2.length}/100文字</p>
                </div>
                <div>
                  <Label htmlFor="feature3">特徴3（100文字以内）</Label>
                  <Textarea
                    id="feature3"
                    placeholder="主要な特徴・メリット3"
                    maxLength={100}
                    rows={3}
                    value={formData.feature3}
                    onChange={(e) => handleInputChange('feature3', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.feature3.length}/100文字</p>
                </div>
              </div>

              <div>
                <Label htmlFor="productOverview">製品概要（140文字以内）</Label>
                <Textarea
                  id="productOverview"
                  placeholder="製品の詳細仕様や特性"
                  maxLength={140}
                  rows={3}
                  value={formData.productOverview}
                  onChange={(e) => handleInputChange('productOverview', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">{formData.productOverview.length}/140文字</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="brandDescription">ブランド説明（200文字以内）</Label>
                  <Textarea
                    id="brandDescription"
                    placeholder="ブランドのコンセプトや価値観"
                    maxLength={200}
                    rows={4}
                    value={formData.brandDescription}
                    onChange={(e) => handleInputChange('brandDescription', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.brandDescription.length}/200文字</p>
                </div>
                <div>
                  <Label htmlFor="companyDescription">会社概要（200文字以内）</Label>
                  <Textarea
                    id="companyDescription"
                    placeholder="会社の事業内容や沿革"
                    maxLength={200}
                    rows={4}
                    value={formData.companyDescription}
                    onChange={(e) => handleInputChange('companyDescription', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.companyDescription.length}/200文字</p>
                </div>
              </div>
            </div>

            {/* 画像アップロード */}
            <div>
              <Label className="text-lg font-bold mb-4 block">画像アップロード</Label>
              <div
                className={`upload-zone rounded-lg p-8 text-center cursor-pointer ${
                  dragOver ? 'dragover' : ''
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  画像をドラッグ&ドロップまたはクリックしてアップロード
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
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {formData.images.map((file, index) => (
                    <div key={index} className="relative bg-gray-100 rounded-lg p-2">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="w-full h-20 object-cover rounded"
                      />
                      <Button
                        onClick={() => removeImage(index)}
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 w-6 h-6"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                      <p className="text-xs text-gray-600 mt-1 truncate">Photo {index + 1}</p>
                    </div>
                  ))}
                </div>
              )}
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
                <div>
                  <Label htmlFor="contactAddress">住所</Label>
                  <Input
                    id="contactAddress"
                    placeholder="東京都渋谷区..."
                    value={formData.contactAddress}
                    onChange={(e) => handleInputChange('contactAddress', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* アクションボタン */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t">
              <Button variant="outline">
                <Save className="w-4 h-4 mr-2" />
                下書き保存
              </Button>
              <Button variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                プレビュー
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