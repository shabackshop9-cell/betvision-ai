import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Star, TrendingUp, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/i18n";

export function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { tr } = useLanguage();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const STATS = [
    { label: tr.userMenu.winRate, value: "72.7%" },
    { label: tr.userMenu.totalProfit, value: "+$919" },
    { label: tr.userMenu.aiAccuracy, value: "80.0%" },
  ];

  return (
    <div ref={ref} className="relative">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all"
        style={{ background: open ? "rgba(255,255,255,0.07)" : "transparent" }}
      >
        <div
          className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
          style={{
            background: "linear-gradient(135deg, rgba(0,255,135,0.25), rgba(124,58,237,0.2))",
            border: "1px solid rgba(0,255,135,0.2)",
          }}
        >
          <User className="h-3.5 w-3.5 text-primary" />
        </div>
        <span className="text-xs font-semibold text-foreground/80 hidden sm:block">{tr.userMenu.analyst}</span>
        <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform hidden sm:block ${open ? "rotate-180" : ""}`} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl overflow-hidden z-50"
            style={{
              background: "hsl(222,47%,5%)",
              border: "1px solid rgba(255,255,255,0.09)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,255,135,0.04)",
            }}
          >
            <div
              className="px-4 py-4"
              style={{
                background: "linear-gradient(135deg, rgba(0,255,135,0.06), rgba(124,58,237,0.04))",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center text-lg"
                  style={{ background: "linear-gradient(135deg, rgba(0,255,135,0.2), rgba(124,58,237,0.15))", border: "1px solid rgba(0,255,135,0.2)" }}
                >
                  🎯
                </div>
                <div>
                  <div className="text-sm font-bold">{tr.userMenu.vipAnalyst}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                      style={{ background: "rgba(245,193,64,0.15)", color: "hsl(43,96%,56%)", border: "1px solid rgba(245,193,64,0.25)" }}
                    >
                      ⭐ VIP
                    </span>
                    <span className="text-[10px] text-muted-foreground">All sports</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center rounded-lg py-1.5"
                    style={{ background: "rgba(255,255,255,0.04)" }}>
                    <div className="text-xs font-mono font-bold text-primary">{s.value}</div>
                    <div className="text-[9px] text-muted-foreground/60 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-2">
              {[
                { icon: TrendingUp, label: tr.userMenu.myAnalytics, href: "/analytics", color: "hsl(152,100%,50%)" },
                { icon: Star, label: tr.userMenu.favorites, href: "/predictions", color: "hsl(43,96%,56%)" },
                { icon: Settings, label: tr.userMenu.settings, href: "/settings", color: "hsl(215,20%,60%)" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group"
                  style={{ color: "hsl(215,20%,65%)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <item.icon className="h-4 w-4" style={{ color: item.color }} />
                  <span className="text-sm font-medium text-foreground/80">{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="px-2 pb-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <button
                className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl transition-all mt-1"
                style={{ color: "hsl(215,20%,55%)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,60,60,0.06)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                <LogOut className="h-4 w-4 text-muted-foreground/50" />
                <span className="text-sm font-medium">{tr.userMenu.signOut}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
