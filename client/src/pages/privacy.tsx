import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">プライバシーポリシー</h1>
          <p className="text-lg text-gray-600">
            個人情報の取り扱いに関する方針
          </p>
        </div>

        <Card>
          <CardContent className="p-8 space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">基本方針</h2>
              <p className="text-gray-700 leading-relaxed">
                株式会社カソクド（以下「当社」といいます。）は、個人情報の重要性を認識し、個人情報の保護に関する法律（個人情報保護法）を遵守し、適切な取り扱いと保護に努めます。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第1条（個人情報の定義）</h2>
              <p className="text-gray-700 leading-relaxed">
                「個人情報」とは、個人情報保護法第2条第1項により定められた、特定の個人を識別することができる情報（他の情報と容易に照合することができ、それにより特定の個人を識別することができることとなるものを含む）を指します。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第2条（個人情報の収集方法）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社は、以下の方法により個人情報を収集します。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>ユーザー登録時にご入力いただく情報</li>
                <li>お問い合わせフォームからのご連絡</li>
                <li>サービス利用時のアクセスログ情報</li>
                <li>その他、当社サービスの利用に際してご提供いただく情報</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第3条（個人情報の利用目的）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社は、収集した個人情報を以下の目的で利用します。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>サービスの提供・運営・改善</li>
                <li>ユーザーからのお問い合わせに対する回答</li>
                <li>利用規約に違反したユーザーや、不正・不当な目的でサービスを利用しようとするユーザーの特定と利用拒否</li>
                <li>新サービス・機能の開発および既存サービスの改善</li>
                <li>メンテナンス、重要なお知らせなど必要に応じたご連絡</li>
                <li>統計データの作成（個人を特定できない形で加工したもの）</li>
                <li>上記利用目的に付帯する目的</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第4条（利用目的の変更）</h2>
              <p className="text-gray-700 leading-relaxed">
                当社は、利用目的が変更前と関連性を有すると合理的に認められる場合に限り、個人情報の利用目的を変更するものとします。利用目的の変更を行った場合には、変更後の目的について、当社所定の方法により、ユーザーに通知し、または本ウェブサイト上に公表するものとします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第5条（個人情報の第三者提供）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社は、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>法令に基づく場合</li>
                <li>人の生命、身体または財産の保護のために必要がある場合であって、本人の同意を得ることが困難であるとき</li>
                <li>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合であって、本人の同意を得ることが困難であるとき</li>
                <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合であって、本人の同意を得ることにより当該事務の遂行に支障を及ぼすおそれがあるとき</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第6条（個人情報の開示）</h2>
              <p className="text-gray-700 leading-relaxed">
                当社は、本人から個人情報の開示を求められたときは、本人に対し、遅滞なくこれを開示します。ただし、開示することにより次のいずれかに該当する場合は、その全部または一部を開示しないこともあり、開示しない決定をした場合には、その旨を遅滞なく通知します。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mt-4">
                <li>本人または第三者の生命、身体、財産その他の権利利益を害するおそれがある場合</li>
                <li>当社の業務の適正な実施に著しい支障を及ぼすおそれがある場合</li>
                <li>その他法令に違反することとなる場合</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第7条（個人情報の訂正および削除）</h2>
              <p className="text-gray-700 leading-relaxed">
                ユーザーは、当社の保有する自己の個人情報が誤った情報である場合には、当社が定める手続きにより、当社に対して個人情報の訂正、追加または削除（以下「訂正等」といいます。）を請求することができます。当社は、ユーザーから前項の請求を受けてその請求に理由があると判断した場合には、遅滞なく、当該個人情報の訂正等を行うものとします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第8条（個人情報の利用停止等）</h2>
              <p className="text-gray-700 leading-relaxed">
                当社は、本人から、個人情報が、利用目的の範囲を超えて取り扱われているという理由、または不正の手段により取得されたものであるという理由により、その利用の停止または消去（以下「利用停止等」といいます。）を求められた場合には、遅滞なく必要な調査を行います。前項の調査結果に基づき、その請求に理由があると判断した場合には、遅滞なく、当該個人情報の利用停止等を行います。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第9条（Cookieその他の技術の利用）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社のサービスは、Cookie及びこれに類する技術を利用することがあります。これらの技術は、当社によるサービスの提供の効率化等に資するものであり、サービスの品質向上を目的として利用されます。
              </p>
              <p className="text-gray-700 leading-relaxed">
                Cookieを無効にしたい場合には、ウェブブラウザの設定を変更することによりCookieを無効にすることができます。ただし、Cookieを無効にすると、サービスの一部の機能をご利用いただけない場合があります。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第10条（プライバシーポリシーの変更）</h2>
              <p className="text-gray-700 leading-relaxed">
                本ポリシーの内容は、法令その他本ポリシーに別段の定めのある事項を除いて、ユーザーに通知することなく、変更することができるものとします。当社が別途定める場合を除いて、変更後のプライバシーポリシーは、本ウェブサイトに掲載したときから効力を生じるものとします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第11条（お問い合わせ窓口）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                本ポリシーに関するお問い合わせは、下記の窓口までお願いいたします。
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">
                  <strong>株式会社カソクド</strong><br />
                  〒162-0807 東京都新宿区東榎町4-2 神楽坂グリーンランドビル6F<br />
                  TEL: 03-3528-9716<br />
                  Email: info@a-ms2.com
                </p>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 text-center">
                制定日：2025年6月2日<br />
                最終更新日：2025年6月2日<br />
                株式会社カソクド
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}