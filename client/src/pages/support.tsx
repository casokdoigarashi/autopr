import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { HelpCircle, Mail, ChevronDown, ChevronUp, Send } from "lucide-react";

const faqData = [
  {
    question: 'ジドリリの料金体系を教えてください',
    answer: 'フリープラン（無料）、プロプラン（月額2,980円）、エンタープライズプラン（月額9,800円）をご用意しています。詳細は料金プランページをご確認ください。'
  },
  {
    question: 'AI自動生成機能はどのように利用しますか？',
    answer: 'プロプラン以上で利用可能です。基本情報を入力後、「AI自動生成」ボタンをクリックするだけで、プロフェッショナルなプレスリリースを生成します。'
  },
  {
    question: 'アップロードできるファイルの制限はありますか？',
    answer: '画像ファイル（JPEG、PNG）とPDFファイルをアップロード可能です。フリープランでは1ファイル最大5MB、プロプラン以上では最大10MBまでです。'
  },
  {
    question: '生成したPDFの商用利用は可能ですか？',
    answer: 'はい、生成されたプレスリリースとPDFは商用利用可能です。ただし、当社のブランディング表示の除去にはプロプラン以上が必要です。'
  }
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-between p-6 h-auto text-left border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <span className="font-medium text-gray-900">{question}</span>
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-6 pb-4">
        <p className="text-gray-700">{answer}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const { toast } = useToast();

  const contactMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest('POST', '/api/contact', data);
    },
    onSuccess: () => {
      toast({
        title: "送信完了",
        description: "お問い合わせを受け付けました。ありがとうございます。",
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    },
    onError: () => {
      toast({
        title: "送信エラー",
        description: "お問い合わせの送信に失敗しました。",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    contactMutation.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">
            お名前 <span className="text-blue-600">*</span>
          </Label>
          <Input
            id="name"
            required
            value={formData.name}
            onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
          />
        </div>
        <div>
          <Label htmlFor="email">
            メールアドレス <span className="text-blue-600">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="subject">
          件名 <span className="text-blue-600">*</span>
        </Label>
        <Input
          id="subject"
          required
          value={formData.subject}
          onChange={(e) => setFormData(prev => ({...prev, subject: e.target.value}))}
        />
      </div>
      <div>
        <Label htmlFor="message">
          お問い合わせ内容 <span className="text-blue-600">*</span>
        </Label>
        <Textarea
          id="message"
          required
          rows={6}
          value={formData.message}
          onChange={(e) => setFormData(prev => ({...prev, message: e.target.value}))}
        />
      </div>
      <Button type="submit" disabled={contactMutation.isPending}>
        <Send className="w-4 h-4 mr-2" />
        {contactMutation.isPending ? '送信中...' : '送信する'}
      </Button>
    </form>
  );
}

export default function SupportPage() {
  return (
    <div className="fade-in py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">サポート</h1>
          <p className="text-lg text-gray-600">
            ご質問やお困りごとがございましたら、お気軽にお問い合わせください
          </p>
        </div>

        <Card>
          <CardContent className="p-0">
            <Tabs defaultValue="faq" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-t-lg">
                <TabsTrigger value="faq" className="flex items-center">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  よくある質問
                </TabsTrigger>
                <TabsTrigger value="contact" className="flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  お問い合わせ
                </TabsTrigger>
              </TabsList>
              <TabsContent value="faq" className="p-8">
                <div className="space-y-4">
                  {faqData.map((item, index) => (
                    <FAQItem key={index} question={item.question} answer={item.answer} />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="contact" className="p-8">
                <ContactForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
