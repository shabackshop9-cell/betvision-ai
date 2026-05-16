import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Home, Zap, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-lg w-full flex flex-col items-center gap-8"
      >
        {/* Glowing 404 */}
        <div className="relative select-none" style={{ height: "120px", width: "240px" }}>
          <div
            className="absolute inset-0 flex items-center justify-center text-[120px] leading-none font-black tracking-tighter"
            style={{
              background: "linear-gradient(135deg, rgba(0,255,135,0.08) 0%, rgba(0,255,135,0.03) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            404
          </div>

          {/* Floating icon in center */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div
              className="h-16 w-16 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(0,255,135,0.15), rgba(0,255,135,0.05))",
                border: "1px solid rgba(0,255,135,0.25)",
                boxShadow: "0 0 40px rgba(0,255,135,0.12)",
              }}
            >
              <Zap className="h-8 w-8" style={{ color: "hsl(152,100%,50%)" }} />
            </div>
          </motion.div>
        </div>

        {/* Text */}
        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">Signal Lost</h1>
          <p className="text-muted-foreground leading-relaxed max-w-sm mx-auto text-sm">
            The AI couldn't locate this page. It may have been moved, deleted, or the URL might be incorrect.
          </p>
        </div>

        {/* Info strip */}
        <div
          className="w-full rounded-2xl px-6 py-4 flex items-center justify-between gap-4"
          style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {[
            { label: "Error Code", value: "404" },
            { label: "Status", value: "Not Found" },
            { label: "AI Status", value: "ACTIVE" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <div
                className="text-sm font-bold font-mono"
                style={{ color: item.label === "AI Status" ? "hsl(152,100%,50%)" : "hsl(215,20%,65%)" }}
              >
                {item.value}
              </div>
              <div className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mt-0.5">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold flex-1 transition-all"
            style={{
              background: "hsl(152,100%,50%)",
              color: "hsl(222,47%,4%)",
              boxShadow: "0 0 24px rgba(0,255,135,0.3)",
            }}
          >
            <Home className="h-4 w-4" />
            Dashboard
          </button>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold flex-1 transition-all"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "hsl(215,20%,65%)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </motion.div>
    </div>
  );
}
