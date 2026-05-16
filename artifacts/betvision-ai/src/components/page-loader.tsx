import { motion } from "framer-motion";

export function PageLoader() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] gap-6"
      style={{ background: "transparent" }}
    >
      {/* Animated bolt logo */}
      <div className="relative">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="h-14 w-14 rounded-2xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(0,255,135,0.2), rgba(0,255,135,0.06))",
            border: "1px solid rgba(0,255,135,0.25)",
            boxShadow: "0 0 40px rgba(0,255,135,0.15)",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M16 3L8 15h5L11 25L20 12h-5L16 3Z" fill="url(#loader_bolt)" />
            <defs>
              <linearGradient id="loader_bolt" x1="14" y1="3" x2="14" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#00FF87" />
                <stop offset="100%" stopColor="#00CC6A" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Pulsing ring */}
        <motion.div
          animate={{ scale: [1, 1.6, 1.6], opacity: [0.4, 0, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0 rounded-2xl"
          style={{ border: "1px solid rgba(0,255,135,0.4)" }}
        />
      </div>

      {/* Loading bars */}
      <div className="flex items-center gap-1.5">
        {[0, 0.15, 0.3].map((delay) => (
          <motion.div
            key={delay}
            animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 0.9, delay, ease: "easeInOut" }}
            className="w-1 rounded-full"
            style={{
              height: "20px",
              background: "hsl(152,100%,50%)",
              boxShadow: "0 0 8px rgba(0,255,135,0.5)",
            }}
          />
        ))}
      </div>

      <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground/50">
        Loading
      </p>
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: "hsl(222,47%,4%)" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-6"
      >
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="h-16 w-16 rounded-2xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(0,255,135,0.2), rgba(0,255,135,0.06))",
            border: "1px solid rgba(0,255,135,0.25)",
            boxShadow: "0 0 60px rgba(0,255,135,0.2)",
          }}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M18 3L9 17h6L12 29L23 14h-6L18 3Z" fill="url(#full_bolt)" />
            <defs>
              <linearGradient id="full_bolt" x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#00FF87" />
                <stop offset="100%" stopColor="#00CC6A" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        <div>
          <div className="text-lg font-bold tracking-tight text-center mb-1">
            BETVISION <span style={{ color: "hsl(152,100%,50%)" }}>AI</span>
          </div>
          <div className="text-xs text-muted-foreground/50 text-center tracking-widest uppercase">
            Initializing AI Engine
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[0, 0.2, 0.4, 0.6, 0.8].map((delay, i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.15, 1, 0.15] }}
              transition={{ repeat: Infinity, duration: 1.5, delay, ease: "easeInOut" }}
              className="h-1 w-8 rounded-full"
              style={{ background: "hsl(152,100%,50%)", boxShadow: "0 0 6px rgba(0,255,135,0.4)" }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
