import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Home, CheckSquare, FileText, Wallet, Camera, BarChart3, MessageSquare, Settings, Trophy, Sparkles, Music2, BookOpen, BookOpenCheck } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/language-provider";
import { TranslationKey } from "@/lib/translations";
import { motion } from "framer-motion";

const getMainItems = (t: (key: TranslationKey) => string, language: string) => [
  {
    title: t("home"),
    url: "/",
    icon: Home,
  },
  {
    title: t("tasks"),
    url: "/tasks",
    icon: CheckSquare,
  },
  {
    title: t("notes"),
    url: "/notes",
    icon: FileText,
  },
  {
    title: t("finance"),
    url: "/finance",
    icon: Wallet,
  },
  {
    title: t("journal"),
    url: "/journal",
    icon: Camera,
  },
  {
    title: language === 'ar' ? 'مكتبة الموسيقى' : 'Music Library',
    url: "/music",
    icon: Music2,
  },
  {
    title: language === 'ar' ? 'مكتبة الكتب' : 'Books Library',
    url: "/books",
    icon: BookOpen,
  },
  {
    title: language === 'ar' ? 'القرآن والأذكار' : 'Quran & Azkar',
    url: "/quran",
    icon: BookOpenCheck,
  },
  {
    title: t("reports"),
    url: "/reports",
    icon: BarChart3,
  },
  {
    title: t("chat"),
    url: "/chat",
    icon: MessageSquare,
  },
];

const getBottomItems = (t: (key: TranslationKey) => string) => [
  {
    title: t("settings"),
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { t, language } = useLanguage();

  const mainItems = getMainItems(t, language);
  const bottomItems = getBottomItems(t);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <motion.div
            className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="h-5 w-5 text-primary" />
          </motion.div>
          <div>
            <h2 className="font-bold text-lg bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              {language === 'ar' ? 'إدارتي' : 'My Manager'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {language === 'ar' ? 'تطبيق الإدارة الشخصي' : 'Personal Management App'}
            </p>
          </div>
        </motion.div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {language === 'ar' ? 'القائمة الرئيسية' : 'Main Menu'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: language === 'ar' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location === item.url}
                      data-testid={`nav-${item.title}`}
                    >
                      <Link href={item.url}>
                        <motion.div
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <item.icon className="h-4 w-4" />
                        </motion.div>
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </motion.div>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {bottomItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={location === item.url}
                data-testid={`nav-${item.title}`}
              >
                <Link href={item.url}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
