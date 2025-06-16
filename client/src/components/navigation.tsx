import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Home, Edit, Tags, Building, LifeBuoy, Mail, Newspaper } from "lucide-react";

const NAV_LINKS = [
  { name: 'ホーム', href: '/', icon: Home },
  { name: 'プレスリリース作成', href: '/create', icon: Edit },
  { name: '料金プラン', href: '/pricing', icon: Tags },
  { name: 'ニュース', href: '/news', icon: Newspaper },
  { name: '会社概要', href: '/company', icon: Building },
  { name: 'サポート', href: '/support', icon: LifeBuoy },
  { name: 'お問い合わせ', href: '/contact', icon: Mail },
];

export default function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 fixed w-full top-0 z-50 card-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/">
                <h1 className="text-2xl font-black text-blue-600 cursor-pointer">ジドリリ</h1>
              </Link>
            </div>
            <div className="hidden md:ml-8 md:flex md:space-x-8">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      location === link.href
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="outline">ログイン</Button>
            <Button>無料で始める</Button>
          </div>
          <div className="md:hidden flex items-center">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-4 mt-8">
                  {NAV_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center px-3 py-2 text-base font-medium rounded-md ${
                          location === link.href
                            ? 'text-blue-600 bg-blue-50'
                            : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                        }`}
                      >
                        <Icon className="w-5 h-5 mr-3" />
                        {link.name}
                      </Link>
                    );
                  })}
                  <div className="pt-4 space-y-2">
                    <Button variant="outline" className="w-full">ログイン</Button>
                    <Button className="w-full">無料で始める</Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
