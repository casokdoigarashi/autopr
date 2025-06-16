import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const plans = [
  {
    name: "フリー",
    price: "¥0",
    period: "/月",
    features: [
      "月3件まで作成",
      "基本テンプレート",
      "PDF出力",
      "メールサポート"
    ],
    buttonText: "無料で始める",
    popular: false
  },
  {
    name: "プロ",
    price: "¥2,980",
    period: "/月",
    features: [
      "月50件まで作成",
      "すべてのテンプレート",
      "AI自動生成",
      "画像アップロード無制限",
      "チャットサポート",
      "ブランディング除去"
    ],
    buttonText: "プロを始める",
    popular: true
  },
  {
    name: "エンタープライズ",
    price: "¥9,800",
    period: "/月",
    features: [
      "無制限作成",
      "カスタムテンプレート",
      "高度なAI機能",
      "チーム管理",
      "専任サポート",
      "API連携",
      "SLA保証"
    ],
    buttonText: "お問い合わせ",
    popular: false
  }
];

export default function PricingPage() {
  return (
    <div className="fade-in py-16 px-4 arigato-gradient min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-stone-800 mb-4">料金プラン</h1>
          <p className="text-xl text-stone-600">
            あなたのニーズに合ったプランをお選びください
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative arigato-card border-none ${plan.popular ? 'ring-2 ring-blue-400 shadow-lg scale-105' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-blue-600 text-white px-4 py-1">
                    人気No.1
                  </Badge>
                </div>
              )}
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold text-stone-800 mb-2">
                  {plan.name}
                </CardTitle>
                <div className="flex items-end justify-center">
                  <span className="text-4xl font-black text-blue-700">{plan.price}</span>
                  <span className="text-stone-600 ml-1">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-stone-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className={`w-full ${plan.popular ? 'arigato-button' : 'border-stone-300 text-stone-700 hover:bg-stone-50'}`}
                  variant={plan.popular ? "default" : "outline"}
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
