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
import { Edit, Save, Eye, FileText, Upload, Sparkles, Loader2, X } from "lucide-react";

interface FormData {
  title: string;
  company: string;
  date: string;
  content: string;
  contact: string;
  images: File[];
}

export default function CreatePage() {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    company: '',
    date: '',
    content: '',
    contact: '',
    images: []
  });
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const aiGenerationMutation = useMutation({
    mutationFn: generateAIContent,
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, content: data.content }));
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
    if (!formData.title || !formData.company || !formData.content) {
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

  return (
    <div className="fade-in py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-3xl">
              <Edit className="w-8 h-8 text-blue-600 mr-3" />
              プレスリリース作成
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* 基本情報 */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">基本情報</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">
                    タイトル <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="プレスリリースのタイトルを入力"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="company">
                    会社名 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="company"
                    placeholder="会社名を入力"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="date">発表日</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="contact">担当者連絡先</Label>
                  <Input
                    id="contact"
                    type="email"
                    placeholder="contact@company.com"
                    value={formData.contact}
                    onChange={(e) => handleInputChange('contact', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* ファイルアップロード */}
            <div>
              <Label className="text-sm font-medium mb-4 block">
                画像・資料アップロード
              </Label>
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
                  ファイルをドラッグ&ドロップまたはクリックしてアップロード
                </p>
                <p className="text-sm text-gray-500">
                  JPEG, PNG, PDF (最大 10MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf"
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
                      <p className="text-xs text-gray-600 mt-1 truncate">{file.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* コンテンツ */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <Label htmlFor="content">
                  プレスリリース内容 <span className="text-red-500">*</span>
                </Label>
                <Button
                  onClick={handleAIGenerate}
                  disabled={aiGenerationMutation.isPending}
                  className="px-4 py-2 text-sm"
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
                id="content"
                placeholder="プレスリリースの内容を入力してください..."
                className="min-h-64"
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
              />
            </div>

            {/* アクションボタン */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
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
