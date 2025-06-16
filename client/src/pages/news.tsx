import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";
import { Link } from "wouter";
import type { NewsArticle } from "@shared/schema";

export default function NewsPage() {
  const { data: articles, isLoading } = useQuery<NewsArticle[]>({
    queryKey: ["/api/news"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">ニュース・リリースノート</h1>
            <p className="text-lg text-gray-600">最新のアップデートやお知らせをお届けします</p>
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">ニュース・リリースノート</h1>
          <p className="text-lg text-gray-600">最新のアップデートやお知らせをお届けします</p>
        </div>

        {articles && articles.length > 0 ? (
          <div className="space-y-6">
            {articles.map((article) => (
              <Card key={article.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">
                        <Link href={`/news/${article.slug}`} className="hover:text-blue-600 transition-colors">
                          {article.title}
                        </Link>
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(article.publishedAt || article.createdAt || new Date()).toLocaleDateString('ja-JP')}
                        </div>
                        {article.category && (
                          <Badge variant="secondary">{article.category}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {article.excerpt && (
                    <p className="text-gray-700 line-clamp-3 mb-4">{article.excerpt}</p>
                  )}
                  <Link 
                    href={`/news/${article.slug}`}
                    className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
                  >
                    続きを読む
                    <Clock className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">記事がありません</h3>
              <p className="text-gray-600">まだニュース記事が投稿されていません。</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}