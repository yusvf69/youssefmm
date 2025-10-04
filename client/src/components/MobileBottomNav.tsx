import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/language-provider";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  CheckSquare,
  MessageSquare,
  MoreHorizontal,
  X,
  FileText,
  Wallet,
  Camera,
  Music2,
  BookOpen,
  BookOpenCheck,
  BarChart3,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const mainNavItems = [
  { url: "/", icon: Home, labelAr: "الرئيسية", labelEn: "Home" },
  { url: "/tasks", icon: CheckSquare, labelAr: "المهام", labelEn: "Tasks" },
  { url: "/chat", icon: MessageSquare, labelAr: "الدردشة", labelEn: "Chat" },
];

const moreNavItems = [
  { url: "/notes", icon: FileText, labelAr: "الملاحظات", labelEn: "Notes" },
  { url: "/finance", icon: Wallet, labelAr: "المالية", labelEn: "Finance" },
  { url: "/journal", icon: Camera, labelAr: "يومياتي", labelEn: "Journal" },
  { url: "/music", icon: Music2, labelAr: "الموسيقى", labelEn: "Music" },
  { url: "/books", icon: BookOpen, labelAr: "الكتب", labelEn: "Books" },
  { url: "/quran", icon: BookOpenCheck, labelAr: "القرآن", labelEn: "Quran" },
  { url: "/reports", icon: BarChart3, labelAr: "التقارير", labelEn: "Reports" },
  { url: "/settings", icon: Settings, labelAr: "الإعدادات", labelEn: "Settings" },
];

export function MobileBottomNav() {
  const [location] = useLocation();
  const { language } = useLanguage();
  const [showMore, setShowMore] = useState(false);
  const isRTL = language === "ar";

  const isActive = (url: string) => location === url;

  return (
    <>
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
            >
              <Card className="rounded-t-3xl border-t shadow-2xl">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold">
                      {isRTL ? "المزيد" : "More"}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowMore(false)}
                      data-testid="button-close-more"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {moreNavItems.map((item, index) => {
                      const Icon = item.icon;
                      const label = isRTL ? item.labelAr : item.labelEn;
                      const active = isActive(item.url);
                      
                      return (
                        <motion.div
                          key={item.url}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Link href={item.url}>
                            <button
                              className={`flex flex-col items-center justify-center w-full aspect-square rounded-2xl transition-all ${
                                active
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-secondary/50 hover:bg-secondary"
                              }`}
                              onClick={() => setShowMore(false)}
                              data-testid={`more-nav-${item.url}`}
                            >
                              <Icon className="w-6 h-6 mb-1" />
                              <span className="text-xs font-medium line-clamp-1">
                                {label}
                              </span>
                            </button>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 z-30 md:hidden"
        data-testid="mobile-bottom-nav"
      >
        <Card className="rounded-t-3xl border-t shadow-2xl">
          <div className="flex items-center justify-around px-2 py-4">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const label = isRTL ? item.labelAr : item.labelEn;
              const active = isActive(item.url);
              
              return (
                <Link key={item.url} href={item.url}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    className={`flex flex-col items-center justify-center px-6 py-2 rounded-2xl transition-all ${
                      active ? "bg-primary/10" : ""
                    }`}
                    data-testid={`bottom-nav-${item.url}`}
                  >
                    <motion.div
                      animate={active ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          active ? "text-primary" : "text-muted-foreground"
                        }`}
                      />
                    </motion.div>
                    <span
                      className={`text-xs mt-1 font-medium ${
                        active ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </span>
                  </motion.button>
                </Link>
              );
            })}
            
            <motion.button
              whileTap={{ scale: 0.9 }}
              className={`flex flex-col items-center justify-center px-6 py-2 rounded-2xl transition-all ${
                showMore ? "bg-primary/10" : ""
              }`}
              onClick={() => setShowMore(!showMore)}
              data-testid="button-more"
            >
              <motion.div
                animate={showMore ? { rotate: 90 } : { rotate: 0 }}
                transition={{ duration: 0.3 }}
              >
                <MoreHorizontal
                  className={`w-6 h-6 ${
                    showMore ? "text-primary" : "text-muted-foreground"
                  }`}
                />
              </motion.div>
              <span
                className={`text-xs mt-1 font-medium ${
                  showMore ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {isRTL ? "المزيد" : "More"}
              </span>
            </motion.button>
          </div>
        </Card>
      </motion.nav>
    </>
  );
}
