import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { Sparkles, FileText, Upload, Smartphone, Languages, Shield, Rocket, Play } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI搭載の自動生成",
    description: "高度なAIが内容を分析し、効果的なプレスリリースを自動生成します。"
  },
  {
    icon: FileText,
    title: "PDF出力対応",
    description: "日本語フォント完全対応のPDFを瞬時に生成。印刷にも最適です。"
  },
  {
    icon: Upload,
    title: "簡単ファイルアップロード",
    description: "画像や資料を簡単アップロード。ドラッグ&ドロップで効率的に管理。"
  },
  {
    icon: Smartphone,
    title: "レスポンシブデザイン",
    description: "どんなデバイスでも美しく表示。外出先でも編集可能です。"
  },
  {
    icon: Languages,
    title: "日本語完全対応",
    description: "日本のビジネス文化に特化した表現とフォーマットを提供。"
  },
  {
    icon: Shield,
    title: "セキュア&プライベート",
    description: "企業秘密を守る最高レベルのセキュリティで安心してご利用いただけます。"
  }
];

const stats = [
  { number: "10,000+", label: "作成されたプレスリリース" },
  { number: "500+", label: "導入企業数" },
  { number: "98%", label: "顧客満足度" },
  { number: "24/7", label: "サポート体制" }
];

export default function HomePage() {
  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6">
            プレスリリースを
            <span className="text-blue-600">簡単に作成</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            AIを活用した次世代のプレスリリース作成プラットフォーム。
            わずか数分で魅力的なプレスリリースが完成します。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/create">
              <Button size="lg" className="px-8 py-4 text-lg">
                <Rocket className="w-5 h-5 mr-2" />
                無料で始める
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="px-8 py-4 text-lg">
              <Play className="w-5 h-5 mr-2" />
              デモを見る
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            なぜジドリリが選ばれるのか
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-8">
                    <div className="text-3xl text-blue-600 mb-4">
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-8">
                  <div className="text-4xl font-black text-blue-600 mb-2">{stat.number}</div>
                  <div className="text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
