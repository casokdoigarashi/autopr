import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Eye, Server, Key, FileCheck, AlertTriangle, CheckCircle } from "lucide-react";

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">セキュリティ</h1>
          <p className="text-lg text-gray-600">
            ジドリリのセキュリティ対策とプライバシー保護について
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-blue-600" />
                データ保護
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">暗号化通信</h4>
                  <p className="text-sm text-gray-600">すべての通信はTLS 1.3で暗号化されています</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">一時的な処理</h4>
                  <p className="text-sm text-gray-600">アップロードされたファイルは処理後即座に削除されます</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">安全なファイル処理</h4>
                  <p className="text-sm text-gray-600">ファイルは一時的にサーバーに保存され、処理完了後に自動削除されます</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-6 w-6 text-purple-600" />
                プライバシー保護
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">メモリ内データ管理</h4>
                  <p className="text-sm text-gray-600">プレスリリースデータはメモリ内で管理され、永続化されません</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">ログ制限</h4>
                  <p className="text-sm text-gray-600">個人情報を含むログは記録されません</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">匿名処理</h4>
                  <p className="text-sm text-gray-600">AI処理時は匿名化されたデータのみを使用</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-6 w-6 text-green-600" />
              AI処理のセキュリティ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  Gemini AI API連携
                </h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Gemini AI APIを使用したセキュアな処理</li>
                  <li>• 入力データの最小限の送信</li>
                  <li>• 処理完了後の即座のデータクリア</li>
                  <li>• Google Cloudセキュリティ基準準拠</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  処理フロー
                </h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• ファイルアップロード → 一時的なサーバー保存</li>
                  <li>• テキスト抽出 → 即座にファイル削除</li>
                  <li>• AI処理 → 結果返却後データ破棄</li>
                  <li>• プレスリリースデータの非永続化</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
              セキュリティ上の注意事項
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 mb-4">
              <div className="flex">
                <AlertTriangle className="h-5 w-5 text-orange-400 mt-0.5 mr-3" />
                <div>
                  <h4 className="font-semibold text-orange-800">機密情報の取り扱いについて</h4>
                  <p className="text-orange-700 text-sm mt-1">
                    極秘情報、個人情報、機密データを含むファイルのアップロードは推奨されません。
                    万全のセキュリティ対策を講じていますが、重要な情報は事前に除去することをお勧めします。
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h5 className="font-semibold mb-2">推奨される利用方法</h5>
                <ul className="space-y-1 text-gray-600">
                  <li>• 公開予定の情報のみを使用</li>
                  <li>• 個人名、連絡先の事前確認</li>
                  <li>• 社内承認済みコンテンツの利用</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2">注意が必要な情報</h5>
                <ul className="space-y-1 text-gray-600">
                  <li>• 個人情報、プライベート情報</li>
                  <li>• 企業機密、戦略情報</li>
                  <li>• 未発表の製品・サービス詳細</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-6 w-6 text-blue-700" />
              技術的セキュリティ対策
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Shield className="h-8 w-8 text-blue-600" />
                </div>
                <h4 className="font-semibold mb-2">ネットワークセキュリティ</h4>
                <p className="text-sm text-gray-600">WAF、DDoS対策、侵入検知システム</p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Server className="h-8 w-8 text-green-600" />
                </div>
                <h4 className="font-semibold mb-2">インフラセキュリティ</h4>
                <p className="text-sm text-gray-600">AWS/Google Cloud セキュリティ基準準拠</p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Key className="h-8 w-8 text-purple-600" />
                </div>
                <h4 className="font-semibold mb-2">アクセス制御</h4>
                <p className="text-sm text-gray-600">多要素認証、最小権限の原則</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>セキュリティ認証・準拠</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary">HTTPS暗号化</Badge>
              <Badge variant="secondary">ファイル自動削除</Badge>
              <Badge variant="secondary">メモリ内データ管理</Badge>
              <Badge variant="secondary">個人情報保護法対応</Badge>
              <Badge variant="secondary">Google Cloud準拠</Badge>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              当サービスは一時的なファイル処理とメモリ内データ管理により、ユーザーデータの安全性を確保しています。
              アップロードされたファイルは処理完了後に自動削除され、プレスリリースデータは永続化されません。
            </p>
            <div className="text-center">
              <p className="text-sm text-gray-500">
                セキュリティに関するお問い合わせ: <span className="text-blue-600">security@a-ms2.com</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}