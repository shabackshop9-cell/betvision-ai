import { motion } from "framer-motion";
import { useLanguage, type Language } from "@/i18n";

const LANGUAGES: { code: Language; flag: string; label: string; short: string }[] = [
  { code: "en", flag: "🇬🇧", label: "English", short: "EN" },
  { code: "fr", flag: "🇫🇷", label: "Français", short: "FR" },
];

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className="flex items-center gap-0.5 p-0.5 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {LANGUAGES.map((lang) => {
        const isActive = language === lang.code;
        return (
          <motion.button
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            whileTap={{ scale: 0.93 }}
            title={lang.label}
            className="relative flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-colors duration-200"
            style={{
              color: isActive ? "hsl(152,100%,50%)" : "hsl(215,20%,50%)",
              background: "transparent",
            }}
          >
            {isActive && (
              <motion.div
                layoutId="lang-active"
                className="absolute inset-0 rounded-lg"
                style={{
                  background: "rgba(0,255,135,0.1)",
                  border: "1px solid rgba(0,255,135,0.2)",
                  boxShadow: "0 0 10px rgba(0,255,135,0.08)",
                }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
              />
            )}
            <span className="relative z-10 text-sm leading-none">{lang.flag}</span>
            <span className="relative z-10 tracking-wider">{lang.short}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
