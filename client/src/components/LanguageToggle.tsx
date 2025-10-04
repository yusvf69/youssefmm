import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";
import { useLanguage } from "@/lib/language-provider";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
      data-testid="button-language-toggle"
      className="hover-elevate active-elevate-2"
    >
      <Languages className="h-5 w-5" />
      <span className="sr-only">تبديل اللغة / Toggle Language</span>
    </Button>
  );
}
