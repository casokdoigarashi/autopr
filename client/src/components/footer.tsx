import { Link } from "wouter";
import { Twitter, Facebook, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-black text-blue-500 mb-4">ジドリリ</h3>
            <p className="text-gray-400 mb-4">
              AIを活用したプレスリリース作成プラットフォーム
            </p>
            <div className="flex space-x-4">
              <Twitter className="w-6 h-6 hover:text-blue-500 cursor-pointer transition-colors" />
              <Facebook className="w-6 h-6 hover:text-blue-500 cursor-pointer transition-colors" />
              <Linkedin className="w-6 h-6 hover:text-blue-500 cursor-pointer transition-colors" />
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">サービス</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/create" className="hover:text-white transition-colors">プレスリリース作成</Link></li>
              <li><span className="hover:text-white cursor-pointer transition-colors">AI自動生成</span></li>
              <li><span className="hover:text-white cursor-pointer transition-colors">PDF出力</span></li>
              <li><span className="hover:text-white cursor-pointer transition-colors">テンプレート</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">サポート</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/support" className="hover:text-white transition-colors">ヘルプセンター</Link></li>
              <li><Link href="/support" className="hover:text-white transition-colors">よくある質問</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">お問い合わせ</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">利用規約</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">会社情報</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/company" className="hover:text-white transition-colors">会社概要</Link></li>
              <li><span className="hover:text-white cursor-pointer transition-colors">採用情報</span></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">プライバシーポリシー</Link></li>
              <li><Link href="/security" className="hover:text-white transition-colors">セキュリティ</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 ジドリリ株式会社. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
