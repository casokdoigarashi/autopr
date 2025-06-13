import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">利用規約・免責事項</h1>
          <p className="text-lg text-gray-600">
            ジドリリサービスご利用に関する利用規約と免責事項
          </p>
        </div>

        <Card>
          <CardContent className="p-8 space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第1条（サービス概要）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当サービスは、ユーザーの入力情報をもとに、AIを用いてプレスリリース文書を自動生成するツールです。本規約は、本サービスをご利用いただくすべての方に適用されます。
              </p>
              <p className="text-gray-700 leading-relaxed">
                この利用規約（以下「本規約」といいます。）は、株式会社カソクド（以下「当社」といいます。）が提供するプレスリリース作成支援サービス「ジドリリ」（以下「本サービス」といいます。）の利用条件を定めるものです。登録ユーザーの皆さま（以下「ユーザー」といいます。）には、本規約に従って、本サービスをご利用いただきます。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第1条の2（AI生成コンテンツについて）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                本サービスで生成される文章は、OpenAI社のAPIを使用した人工知能によって自動生成されています。そのため、事実に基づかない情報や不適切な表現が含まれる可能性があります。
              </p>
              <p className="text-gray-700 leading-relaxed">
                本サービスを通じて生成された内容の使用については、すべて利用者の責任において行ってください。生成された情報の正確性や合法性について、当社は一切保証いたしません。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第1条の3（入力データの取り扱い）</h2>
              <p className="text-gray-700 leading-relaxed">
                ユーザーが本サービスに入力した内容は、AI生成処理のために外部のAI API（OpenAI）に送信される場合があります。機密情報の入力はお控えください。当社は、入力されたデータの機密性について保証するものではありません。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第2条（利用登録）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                1. 登録希望者が当社の定める方法によって利用登録を申請し、当社がこれを承認することによって、利用登録が完了するものとします。
              </p>
              <p className="text-gray-700 leading-relaxed mb-4">
                2. 当社は、利用登録の申請者に以下の事由があると判断した場合、利用登録の申請を承認しないことがあり、その理由については一切の開示義務を負わないものとします。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>利用登録の申請に際して虚偽の事項を届け出た場合</li>
                <li>本規約に違反したことがある者からの申請である場合</li>
                <li>その他、当社が利用登録を相当でないと判断した場合</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第3条（ユーザーIDおよびパスワードの管理）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                1. ユーザーは、自己の責任において、本サービスのユーザーIDおよびパスワードを適切に管理するものとします。
              </p>
              <p className="text-gray-700 leading-relaxed mb-4">
                2. ユーザーは、いかなる場合にも、ユーザーIDおよびパスワードを第三者に譲渡または貸与し、もしくは第三者と共用することはできません。
              </p>
              <p className="text-gray-700 leading-relaxed">
                3. 当社は、ユーザーIDとパスワードの組み合わせが登録情報と一致してログインされた場合には、そのユーザーIDを登録しているユーザー自身による利用とみなします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第4条（禁止事項）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>法令または公序良俗に違反する行為</li>
                <li>犯罪行為に関連する行為</li>
                <li>当社、本サービスの他のユーザー、または第三者のサーバーまたはネットワークの機能を破壊したり、妨害したりする行為</li>
                <li>当社のサービスの運営を妨害するおそれのある行為</li>
                <li>他のユーザーに関する個人情報等を収集または蓄積する行為</li>
                <li>不正アクセスをし、またはこれを試みる行為</li>
                <li>他のユーザーに成りすます行為</li>
                <li>当社のサービスに関連して、反社会的勢力に対して直接または間接に利益を供与する行為</li>
                <li>その他、当社が不適切と判断する行為</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第5条（本サービスの提供の停止等）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社は、以下のいずれかの事由があると判断した場合、ユーザーに事前に通知することなく本サービスの全部または一部の提供を停止または中断することができるものとします。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>本サービスにかかるコンピュータシステムの保守点検または更新を行う場合</li>
                <li>地震、落雷、火災、停電または天災などの不可抗力により、本サービスの提供が困難となった場合</li>
                <li>コンピュータまたは通信回線等が事故により停止した場合</li>
                <li>その他、当社が本サービスの提供が困難と判断した場合</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第6条（著作権）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                1. ユーザーは、自ら著作権等の必要な知的財産権を有するか、または必要な権利者の許諾を得た文章、画像や映像等の情報に関してのみ、本サービスを利用し、投稿ないしアップロードすることができるものとします。
              </p>
              <p className="text-gray-700 leading-relaxed">
                2. ユーザーが本サービスを利用して投稿ないしアップロードした文章、画像、映像等の著作権については、当該ユーザーその他既存の権利者に留保されるものとします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第7条（利用制限および登録抹消）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                当社は、ユーザーが以下のいずれかに該当する場合には、事前の通知なく、投稿データを削除し、ユーザーに対して本サービスの全部もしくは一部の利用を制限しまたはユーザーとしての登録を抹消することができるものとします。
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>本規約のいずれかの条項に違反した場合</li>
                <li>登録事項に虚偽の事実があることが判明した場合</li>
                <li>料金等の支払債務の不履行があった場合</li>
                <li>当社からの連絡に対し、一定期間返答がない場合</li>
                <li>本サービスについて、最後の利用から一定期間利用がない場合</li>
                <li>その他、当社が本サービスの利用を適当でないと判断した場合</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第8条（免責事項）</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                1. 当社は、本サービスに事実上または法律上の瑕疵（安全性、信頼性、正確性、完全性、有効性、特定の目的への適合性、セキュリティなどに関する欠陥、エラーやバグ、権利侵害などを含みます。）がないことを明示的にも黙示的にも保証しておりません。
              </p>
              <p className="text-gray-700 leading-relaxed mb-4">
                2. 当社は、本サービスに起因してユーザーに生じたあらゆる損害について一切の責任を負いません。ただし、本サービスに関する当社とユーザーとの間の契約（本規約を含みます。）が消費者契約法に定める消費者契約となる場合、この免責規定は適用されません。
              </p>
              <p className="text-gray-700 leading-relaxed mb-4">
                3. 本サービスの利用によって生じた直接的・間接的な損害に対し、当社は一切の責任を負いません。サービスの内容は予告なく変更・終了する場合があります。
              </p>
              <p className="text-gray-700 leading-relaxed">
                4. AI生成コンテンツの精度、適切性、法的妥当性について、当社は一切の保証を行わず、これらに起因する損害について責任を負いません。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第9条（サービス内容の変更等）</h2>
              <p className="text-gray-700 leading-relaxed">
                当社は、ユーザーに通知することなく、本サービスの内容を変更しまたは本サービスの提供を中止することができるものとし、これによってユーザーに生じた損害について一切の責任を負いません。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第10条（利用規約の変更）</h2>
              <p className="text-gray-700 leading-relaxed">
                当社は、必要と判断した場合には、ユーザーに通知することなくいつでも本規約を変更することができるものとします。なお、本規約の変更後、本サービスの利用を開始した場合には、当該ユーザーは変更後の規約に同意したものとみなします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第11条（準拠法・裁判管轄）</h2>
              <p className="text-gray-700 leading-relaxed">
                本規約の解釈にあたっては、日本法を準拠法とします。本サービスに関して紛争が生じた場合には、東京地方裁判所を専属的合意管轄とします。
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">第12条（お問い合わせ）</h2>
              <p className="text-gray-700 leading-relaxed">
                本サービスに関するお問い合わせは、info@a-ms2.com までお願いいたします。
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 text-center">
                制定日：2025年6月2日<br />
                株式会社カソクド
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}