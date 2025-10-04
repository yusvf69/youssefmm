import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { LanguageProvider, useLanguage } from "@/lib/language-provider";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { NotificationService } from "@/lib/notification-service";
import { useEffect } from "react";
import Dashboard from "@/pages/Dashboard";
import Tasks from "@/pages/Tasks";
import Notes from "@/pages/Notes";
import Finance from "@/pages/Finance";
import Journal from "@/pages/Journal";
import Reports from "@/pages/Reports";
import Chat from "@/pages/Chat";
import Settings from "@/pages/Settings";
import MusicLibrary from "@/pages/MusicLibrary";
import BooksLibrary from "@/pages/BooksLibrary";
import QuranAzkar from "@/pages/QuranAzkar";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/notes" component={Notes} />
      <Route path="/finance" component={Finance} />
      <Route path="/journal" component={Journal} />
      <Route path="/reports" component={Reports} />
      <Route path="/chat" component={Chat} />
      <Route path="/music" component={MusicLibrary} />
      <Route path="/books" component={BooksLibrary} />
      <Route path="/quran" component={QuranAzkar} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { t } = useLanguage();
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  useEffect(() => {
    NotificationService.init();
    
    return () => {
      NotificationService.stopAlarmChecker();
    };
  }, []);

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-background sticky top-0 z-40">
            <div className="hidden md:block">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </div>
            <div className="md:hidden">
              <h1 className="text-lg font-bold">{t('appName') || 'إدارتي'}</h1>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6 pb-24 md:pb-6">
            <Router />
          </main>
          <footer className="hidden md:block border-t bg-background p-4">
            <p className="text-sm text-center text-muted-foreground">
              {t('madeBy')}
            </p>
          </footer>
        </div>
        <MobileBottomNav />
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="ui-theme">
        <LanguageProvider defaultLanguage="ar" storageKey="app-language">
          <TooltipProvider>
            <AppContent />
            <Toaster />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
