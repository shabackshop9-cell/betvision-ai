import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Bot, Sparkles, ChevronDown } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  "Best picks today?",
  "Explain value bets",
  "My win rate analysis",
  "Odds movement tips",
];

const AI_RESPONSES: Record<string, string> = {
  default: "I'm your BetVision AI analyst. I can help you understand predictions, analyze your betting patterns, explain market odds, and identify value bets. What would you like to know?",
  "best picks today?": "🔥 **Top picks right now:**\n\n1. **Bayern Munich Win** — 83% confidence, +8.3% edge\n2. **Boston Celtics Win** — 81% confidence, strong form\n3. **Man City Win** — 78% confidence, home advantage\n\nAll three show positive expected value. Bayern has the strongest edge based on current market pricing.",
  "explain value bets": "💡 **Value Bets explained:**\n\nA value bet exists when our AI calculates a higher probability of winning than the bookmaker's implied odds suggest.\n\n**Formula:** Edge = AI Probability − Implied Probability\n\nFor example, if we give Bayern a 70% chance but Bet365 implies 60%, that's a **+10% edge** — strong value.\n\nAlways bet value, not favorites.",
  "my win rate analysis": "📊 **Your Performance:**\n\n• Win Rate: **72.7%** — top 15% of analysts\n• AI Accuracy: **80.0%** — excellent model alignment\n• Current Streak: 🔥 **3 wins**\n• Best Streak: 4 wins\n\nYour football bets are outperforming. Consider increasing stake size on high-confidence football picks.",
  "odds movement tips": "📈 **Reading Odds Movements:**\n\n• **Shortening odds** (e.g. 2.0 → 1.7): Sharp money backing this — follow the steam\n• **Drifting odds** (e.g. 1.7 → 2.0): Public money fading, consider the opposite\n• **Steam moves**: Rapid movement across 3+ books = coordinated sharp action\n\nPinnacle and Betfair set the sharpest lines — use them as benchmarks.",
};

function getBotResponse(input: string): string {
  const lower = input.toLowerCase().trim();
  for (const [key, response] of Object.entries(AI_RESPONSES)) {
    if (key !== "default" && lower.includes(key)) return response;
  }
  if (lower.includes("streak") || lower.includes("win")) return AI_RESPONSES["my win rate analysis"];
  if (lower.includes("value") || lower.includes("edge")) return AI_RESPONSES["explain value bets"];
  if (lower.includes("odds") || lower.includes("movement") || lower.includes("line")) return AI_RESPONSES["odds movement tips"];
  if (lower.includes("pick") || lower.includes("today") || lower.includes("best")) return AI_RESPONSES["best picks today?"];
  return "Great question. Based on current market data and your betting history, I'd recommend focusing on high-confidence predictions (>75%) with positive value edges. Your football performance is particularly strong — Bayern-style home favorites in form have been your most profitable picks.";
}

function formatContent(content: string) {
  const lines = content.split("\n");
  return lines.map((line, i) => {
    const formatted = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^• /, '');
    const isBullet = line.startsWith("• ");
    return (
      <span key={i} className={isBullet ? "flex gap-2 items-start" : ""}>
        {isBullet && <span className="text-primary mt-0.5 shrink-0">•</span>}
        <span dangerouslySetInnerHTML={{ __html: formatted }} />
        {i < lines.length - 1 && <br />}
      </span>
    );
  });
}

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: AI_RESPONSES.default,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content) return;
    setInput("");

    const userMsg: Message = { id: Date.now().toString(), role: "user", content, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    setTimeout(() => {
      const response = getBotResponse(content);
      setTyping(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      }]);
    }, 800 + Math.random() * 600);
  }

  return (
    <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9, originX: 1, originY: 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
            className="rounded-2xl overflow-hidden flex flex-col w-[340px] sm:w-[380px]"
            style={{
              height: "480px",
              background: "rgba(7,9,18,0.97)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.7), 0 0 60px rgba(124,58,237,0.08)",
            }}
          >
            {/* Header */}
            <div
              className="px-4 py-3 flex items-center gap-3 shrink-0"
              style={{
                background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(0,255,135,0.06))",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div
                className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(0,255,135,0.15))", border: "1px solid rgba(124,58,237,0.3)" }}
              >
                <Bot className="h-4 w-4" style={{ color: "hsl(258,88%,66%)" }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold">BetVision AI</span>
                  <Sparkles className="h-3 w-3" style={{ color: "hsl(43,96%,56%)" }} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary live-pulse" />
                  <span className="text-[10px] text-muted-foreground">AI Analyst · Always on</span>
                </div>
              </div>
              <button onClick={() => setOpen(false)}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors hover:bg-white/5">
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0 mr-2 mt-1"
                      style={{ background: "rgba(124,58,237,0.15)" }}>
                      <Bot className="h-3 w-3" style={{ color: "hsl(258,88%,66%)" }} />
                    </div>
                  )}
                  <div
                    className="max-w-[85%] rounded-2xl px-3 py-2.5 text-xs leading-relaxed"
                    style={
                      msg.role === "user"
                        ? { background: "rgba(0,255,135,0.12)", border: "1px solid rgba(0,255,135,0.2)", color: "hsl(210,40%,96%)" }
                        : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)", color: "hsl(210,40%,90%)" }
                    }
                  >
                    {formatContent(msg.content)}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: "rgba(124,58,237,0.15)" }}>
                    <Bot className="h-3 w-3" style={{ color: "hsl(258,88%,66%)" }} />
                  </div>
                  <div className="rounded-2xl px-4 py-3 flex items-center gap-1"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    {[0, 0.2, 0.4].map((delay) => (
                      <motion.div
                        key={delay}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay, ease: "easeInOut" }}
                        className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick actions */}
            <div className="px-4 py-2 flex gap-1.5 overflow-x-auto shrink-0"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action}
                  onClick={() => sendMessage(action)}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-all shrink-0"
                  style={{ background: "rgba(255,255,255,0.05)", color: "hsl(215,20%,60%)", border: "1px solid rgba(255,255,255,0.07)" }}
                >
                  {action}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-4 pb-4 pt-2 shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Ask AI analyst..."
                  className="flex-1 px-3 py-2.5 rounded-xl text-xs focus:outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "hsl(210,40%,96%)",
                  }}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(124,58,237,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                  className="h-9 w-9 rounded-xl flex items-center justify-center disabled:opacity-40 transition-all shrink-0"
                  style={{ background: "linear-gradient(135deg, hsl(258,88%,66%), hsl(152,100%,40%))", boxShadow: "0 0 16px rgba(124,58,237,0.3)" }}
                >
                  <Send className="h-3.5 w-3.5 text-white" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="h-12 w-12 rounded-2xl flex items-center justify-center relative"
        style={{
          background: open
            ? "rgba(255,255,255,0.08)"
            : "linear-gradient(135deg, hsl(258,88%,60%), hsl(152,100%,40%))",
          boxShadow: open ? "none" : "0 8px 32px rgba(124,58,237,0.4), 0 0 60px rgba(124,58,237,0.2)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="h-5 w-5 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
        {!open && (
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="absolute inset-0 rounded-2xl"
            style={{ background: "rgba(124,58,237,0.3)" }}
          />
        )}
      </motion.button>
    </div>
  );
}
