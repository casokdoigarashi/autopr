import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import HomePage from "@/pages/home";
import CreatePage from "@/pages/create";
import PricingPage from "@/pages/pricing";
import CompanyPage from "@/pages/company";
import SupportPage from "@/pages/support";
import ContactPage from "@/pages/contact";
import TermsPage from "@/pages/terms";
import PrivacyPage from "@/pages/privacy";
import SecurityPage from "@/pages/security";
import NewsPage from "@/pages/news";
import NewsArticlePage from "@/pages/news-article";
import AdminNewsPage from "@/pages/admin-news";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/create" component={CreatePage} />
      <Route path="/pricing" component={PricingPage} />
      <Route path="/company" component={CompanyPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/security" component={SecurityPage} />
      <Route path="/news" component={NewsPage} />
      <Route path="/news/:slug" component={NewsArticlePage} />
      <Route path="/admin/news" component={AdminNewsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-warm-gray">
          <Navigation />
          <div className="pt-16">
            <Router />
          </div>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
