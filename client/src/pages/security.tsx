import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, FileCheck, Server, AlertTriangle } from "lucide-react";

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">セキュリティ</h1>
          <p className="text-lg text-gray-600">
            お客様の情報を守るためのセキュリティ対策
          </p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-6 h-6 mr-2 text-blue-600" />
                セキュリティ基本方針
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                株式会社カソクドは、お客様からお預かりした大切な情報を保護し、安全なサービス提供を実現するため、
                包括的なセキュリティ対策を実施しています。情報セキュリティを経営の重要課題として位置づけ、
                継続的な改善に取り組んでいます。
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lock className="w-5 h-5 mr-2 text-green-600" />
                  データ暗号化
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-700">
                  <li>• 通信データのSSL/TLS暗号化</li>
                  <li>• 保存データの暗号化</li>
                  <li>• パスワードのハッシュ化</li>
                  <li>• 機密情報の暗号化保存</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Eye className="w-5 h-5 mr-2 text-purple-600" />
                  アクセス管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-700">
                  <li>• 多要素認証の実装</li>
                  <li>• 役割ベースアクセス制御</li>
                  <li>• 定期的なアクセス権限の見直し</li>
                  <li>• セッション管理とタイムアウト</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileCheck className="w-5 h-5 mr-2 text-orange-600" />
                  監査・ログ管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-700">
                  <li>• システムアクセスログの記録</li>
                  <li>• 操作履歴の追跡</li>
                  <li>• 異常アクセスの検知</li>
                  <li>• 定期的なセキュリティ監査</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Server className="w-5 h-5 mr-2 text-blue-600" />
                  インフラセキュリティ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-700">
                  <li>• ファイアウォールによる通信制御</li>
                  <li>• DDoS攻撃対策</li>
                  <li>• 侵入検知システム</li>
                  <li>• 定期的なセキュリティパッチ適用</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>開発・運用セキュリティ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">セキュアな開発プロセス</h3>
                <p className="text-gray-700 mb-3">
                  セキュリティを考慮した開発ライフサイクルを実践し、脆弱性の混入を防止しています。
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                  <li>セキュリティコードレビュー</li>
                  <li>脆弱性診断の実施</li>
                  <li>セキュリティテストの自動化</li>
                  <li>依存関係の脆弱性管理</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">運用セキュリティ</h3>
                <p className="text-gray-700 mb-3">
                  24時間365日のシステム監視体制により、セキュリティインシデントの早期発見・対応を行っています。
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                  <li>リアルタイムセキュリティ監視</li>
                  <li>インシデント対応手順の整備</li>
                  <li>バックアップとディザスタリカバリ</li>
                  <li>従業員のセキュリティ教育</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>コンプライアンス</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">準拠法規・基準</h3>
                  <ul className="space-y-1 text-gray-700">
                    <li>• 個人情報保護法</li>
                    <li>• 不正アクセス行為の禁止等に関する法律</li>
                    <li>• サイバーセキュリティ基本法</li>
                    <li>• ISO 27001 ガイドライン準拠</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">認証・資格</h3>
                  <ul className="space-y-1 text-gray-700">
                    <li>• 情報セキュリティマネジメントシステム</li>
                    <li>• プライバシーマーク取得予定</li>
                    <li>• 情報セキュリティ監査</li>
                    <li>• 第三者セキュリティ評価</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                セキュリティインシデント対応
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-700">
                  万一セキュリティインシデントが発生した場合は、以下の体制で迅速に対応いたします。
                </p>
                
                <div className="bg-red-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-red-900 mb-2">緊急時対応フロー</h3>
                  <ol className="list-decimal list-inside text-red-800 space-y-1">
                    <li>インシデントの検知・報告</li>
                    <li>影響範囲の調査・特定</li>
                    <li>被害拡大の防止措置</li>
                    <li>関係者への迅速な通知</li>
                    <li>復旧作業の実施</li>
                    <li>再発防止策の検討・実装</li>
                  </ol>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">お客様への連絡</h3>
                  <p className="text-gray-700">
                    お客様の個人情報に関わるセキュリティインシデントが発生した場合は、
                    法令に基づき適切な時期に、影響を受けるお客様に直接ご連絡いたします。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>セキュリティに関するお問い合わせ</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                セキュリティに関するご質問やご報告は、以下の専用窓口までお願いいたします。
              </p>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-800">
                  <strong>セキュリティ専用窓口</strong><br />
                  Email: security@a-ms2.com<br />
                  TEL: 03-3528-9716（平日 9:00-18:00）
                </p>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                ※ セキュリティに関する重要な情報については、暗号化メールでのご連絡をお願いする場合があります。
              </p>
            </CardContent>
          </Card>

          <div className="bg-gray-50 p-6 rounded-lg text-center">
            <p className="text-sm text-gray-600">
              最終更新日：2025年6月2日<br />
              株式会社カソクド
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}