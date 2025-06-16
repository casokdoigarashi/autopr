import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ContactFormData {
  name: string;
  email: string;
  company: string;
  phone: string;
  subject: string;
  message: string;
  inquiryType: string;
}

export default function ContactPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    company: '',
    phone: '',
    subject: '',
    message: '',
    inquiryType: ''
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      return await apiRequest('POST', '/api/contact', data);
    },
    onSuccess: () => {
      toast({
        title: "送信完了",
        description: "お問い合わせを受け付けました。3営業日以内にご連絡いたします。",
      });
      // フォームリセット
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        subject: '',
        message: '',
        inquiryType: ''
      });
    },
    onError: () => {
      toast({
        title: "送信エラー",
        description: "お問い合わせの送信に失敗しました。しばらく経ってから再度お試しください。",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "入力エラー",
        description: "必須項目を入力してください。",
        variant: "destructive",
      });
      return;
    }

    contactMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof ContactFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen arigato-gradient py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-stone-800 mb-4">お問い合わせ</h1>
          <p className="text-lg text-stone-600">
            プレスリリース作成や弊社サービスに関するご質問・ご相談をお気軽にお寄せください。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 会社情報 */}
          <div className="lg:col-span-1">
            <Card className="arigato-card border-none">
              <CardHeader>
                <CardTitle className="flex items-center text-stone-800">
                  <Mail className="w-5 h-5 mr-2 text-blue-700" />
                  株式会社カソクド
                </CardTitle>
                <CardDescription className="text-stone-600">
                  PR・プロモーション事業
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-blue-700 mt-1" />
                  <div>
                    <p className="font-medium text-stone-800">所在地</p>
                    <p className="text-sm text-stone-600">
                      〒162-0807<br />
                      東京都新宿区東榎町4-2<br />
                      神楽坂グリーンランドビル6F
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-blue-700" />
                  <div>
                    <p className="font-medium text-stone-800">電話番号</p>
                    <p className="text-sm text-stone-600">03-3528-9716</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-blue-700" />
                  <div>
                    <p className="font-medium text-stone-800">メールアドレス</p>
                    <p className="text-sm text-stone-600">info@a-ms2.com</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200">
                  <p className="text-sm text-stone-600">
                    営業時間: 平日 9:00-18:00<br />
                    （土日祝日はお休みをいただいております）
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* お問い合わせフォーム */}
          <div className="lg:col-span-2">
            <Card className="arigato-card border-none">
              <CardHeader>
                <CardTitle className="text-stone-800">お問い合わせフォーム</CardTitle>
                <CardDescription className="text-stone-600">
                  下記フォームにご記入いただき、送信ボタンを押してください。
                  <span className="text-blue-600">*</span> は必須項目です。
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">
                        お名前 <span className="text-blue-600">*</span>
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="山田太郎"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email">
                        メールアドレス <span className="text-blue-600">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="example@company.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="company">会社名</Label>
                      <Input
                        id="company"
                        type="text"
                        value={formData.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                        placeholder="株式会社サンプル"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">電話番号</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="03-1234-5678"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="inquiryType">お問い合わせ種別</Label>
                    <Select value={formData.inquiryType} onValueChange={(value) => handleInputChange('inquiryType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="お問い合わせの種別を選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="press-release">プレスリリース作成について</SelectItem>
                        <SelectItem value="pr-service">PR・プロモーションサービスについて</SelectItem>
                        <SelectItem value="studio">ハウススタジオについて</SelectItem>
                        <SelectItem value="webshop">ウェブショップについて</SelectItem>
                        <SelectItem value="partnership">業務提携・協業について</SelectItem>
                        <SelectItem value="media">メディア・取材について</SelectItem>
                        <SelectItem value="other">その他</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="subject">件名</Label>
                    <Input
                      id="subject"
                      type="text"
                      value={formData.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      placeholder="お問い合わせの件名をご記入ください"
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">
                      お問い合わせ内容 <span className="text-blue-600">*</span>
                    </Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      placeholder="お問い合わせ内容を詳しくご記入ください"
                      rows={6}
                      required
                    />
                  </div>

                  <div className="pt-4">
                    <Button 
                      type="submit" 
                      disabled={contactMutation.isPending}
                      className="w-full md:w-auto arigato-button"
                    >
                      {contactMutation.isPending ? (
                        <>処理中...</>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          送信する
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="text-sm text-stone-600 bg-blue-50 p-4 rounded-xl border border-blue-200">
                    <p className="font-medium mb-2 text-stone-800">個人情報の取り扱いについて</p>
                    <p>
                      ご入力いただいた個人情報は、お問い合わせの回答のみに使用し、
                      第三者に提供することはございません。
                      詳細は弊社プライバシーポリシーをご確認ください。
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}