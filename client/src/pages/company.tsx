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
              <h2 className="text-2xl font-bold text-blue-600 mb-4">ジドリリ株式会社</h2>
              <p className="text-lg text-gray-600">
                プレスリリース作成の新しいスタンダードを創造する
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
                    <span className="font-medium w-20">社名</span>
                    <span>ジドリリ株式会社</span>
                  </div>
                  <div className="flex">
                    <span className="font-medium w-20">設立</span>
                    <span>2023年4月1日</span>
                  </div>
                  <div className="flex">
                    <span className="font-medium w-20">資本金</span>
                    <span>1,000万円</span>
                  </div>
                  <div className="flex">
                    <span className="font-medium w-20">従業員数</span>
                    <span>25名</span>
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
                    <MapPin className="w-5 h-5 text-blue-500 mr-2" />
                    <span>東京都渋谷区道玄坂1-1-1</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-blue-500 mr-2" />
                    <span>03-1234-5678</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-blue-500 mr-2" />
                    <span>info@jidoriri.com</span>
                  </div>
                  <div className="flex items-center">
                    <Globe className="w-5 h-5 text-blue-500 mr-2" />
                    <span>https://jidoriri.com</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 text-blue-600 mr-2" />
                ミッション
              </h3>
              <p className="text-gray-700 leading-relaxed">
                私たちは、AIとテクノロジーの力で、企業の情報発信を革新することを使命としています。
                従来のプレスリリース作成の課題を解決し、より効率的で魅力的な情報発信を可能にします。
                すべての企業が持つ価値ある情報を、適切な形で世界に届けるお手伝いをいたします。
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Eye className="w-5 h-5 text-blue-600 mr-2" />
                ビジョン
              </h3>
              <p className="text-gray-700 leading-relaxed">
                2030年までに、日本のプレスリリース市場において最も信頼され、
                利用されるプラットフォームになることを目指しています。
                企業の情報発信がより戦略的で効果的になる世界を実現します。
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
