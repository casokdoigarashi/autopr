import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Phone, Mail, Globe, Lightbulb, Eye } from "lucide-react";

export default function CompanyPage() {
  return (
    <div className="fade-in py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">会社概要</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-blue-600 mb-4">株式会社カソクド</h2>
              <p className="text-lg text-gray-600">
                デザイン性のあるものを世に伝えていきます
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                  会社情報
                </h3>
                <div className="space-y-3 text-gray-700">
                  <div className="flex">
                    <span className="font-medium w-24">社名</span>
                    <span>株式会社カソクド</span>
                  </div>
                  <div className="flex">
                    <span className="font-medium w-24">英語表記</span>
                    <span>Casokdo Inc.</span>
                  </div>
                  <div className="flex">
                    <span className="font-medium w-24">所在地</span>
                    <span>〒162-0807 東京都新宿区東榎町4-2 神楽坂グリーンランドビル6F</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Phone className="w-5 h-5 text-blue-600 mr-2" />
                  お問い合わせ
                </h3>
                <div className="space-y-3 text-gray-700">
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-blue-500 mr-2" />
                    <span>TEL: 03-3528-9716</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-blue-500 mr-2" />
                    <span>FAX: 03-3528-9719</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-blue-500 mr-2" />
                    <span>info@a-ms2.com</span>
                  </div>
                  <div className="flex items-center">
                    <Globe className="w-5 h-5 text-blue-500 mr-2" />
                    <span>https://www.a-ms2.com/</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">事業内容</h3>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">PR・プロモーション事業</h4>
                  <p className="text-blue-800">
                    企業のブランディング、マーケティング戦略の企画・実行、プレスリリース作成支援など、総合的なPR・プロモーションサービスを提供
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">ハウススタジオ事業（ARIGATO Living）</h4>
                  <p className="text-green-800">
                    撮影・イベント用のハウススタジオを運営し、クリエイティブな空間とサービスを提供
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">EC事業（ARIGATO Giving）</h4>
                  <p className="text-purple-800">
                    ウェブショップを運営し、デザイン性に優れた商品の企画・販売を展開
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 text-blue-600 mr-2" />
                企業理念
              </h3>
              <p className="text-gray-700 leading-relaxed text-lg font-medium text-center">
                「デザイン性のあるものを世に伝えていく」
              </p>
              <p className="text-gray-700 leading-relaxed mt-4">
                私たちは、優れたデザインや価値のある商品・サービスを、効果的なコミュニケーションを通じて世の中に広めることを使命としています。
                クリエイティブな発想と戦略的なアプローチで、お客様のビジネス成長をサポートします。
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">アクセス</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 mb-2">
                  <strong>最寄り駅：</strong>JR総武線・東西線「飯田橋駅」より徒歩5分
                </p>
                <p className="text-gray-700 mb-2">
                  <strong>地下鉄：</strong>有楽町線・南北線・大江戸線「飯田橋駅」より徒歩3分
                </p>
                <p className="text-gray-700">
                  神楽坂の落ち着いた環境で、クリエイティブな仕事に取り組んでいます。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
