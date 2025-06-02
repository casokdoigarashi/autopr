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
import { Edit, Save, Eye, FileText, Upload, Sparkles, Loader2, X, Image as ImageIcon } from "lucide-react";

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
        content: formData.overview,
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
            {/* 基本情報 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">基本情報</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">種別</Label>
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
                  <Label htmlFor="releaseDate">発表日</Label>
                  <Input
                    id="releaseDate"
                    type="date"
                    value={formData.releaseDate}
                    onChange={(e) => handleInputChange('releaseDate', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="title">
                    タイトル <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="プレスリリースのタイトル"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="subtitle">サブタイトル</Label>
                  <Input
                    id="subtitle"
                    placeholder="サブタイトル（任意）"
                    value={formData.subtitle}
                    onChange={(e) => handleInputChange('subtitle', e.target.value)}
                  />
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
                  <Label htmlFor="website">Webサイト</Label>
                  <Input
                    id="website"
                    placeholder="https://company.com"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="companyAddress">会社住所</Label>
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
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-2">概要</h2>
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
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="productServiceName">製品・サービス名</Label>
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
                  <Label htmlFor="releaseSchedule">リリース予定</Label>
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
                  <Label htmlFor="pricing">価格</Label>
                  <Input
                    id="pricing"
                    placeholder="価格設定"
                    value={formData.pricing}
                    onChange={(e) => handleInputChange('pricing', e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="overview">概要</Label>
                <Textarea
                  id="overview"
                  placeholder="製品・サービスの概要説明"
                  rows={4}
                  value={formData.overview}
                  onChange={(e) => handleInputChange('overview', e.target.value)}
                />
              </div>
            </div>

            {/* 詳細 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">詳細</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="background">背景</Label>
                  <Textarea
                    id="background"
                    placeholder="開発・提供の背景"
                    rows={3}
                    value={formData.background}
                    onChange={(e) => handleInputChange('background', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="productDetails">製品・サービス詳細</Label>
                  <Textarea
                    id="productDetails"
                    placeholder="詳細な機能・仕様"
                    rows={4}
                    value={formData.productDetails}
                    onChange={(e) => handleInputChange('productDetails', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="features">特徴・強み</Label>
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