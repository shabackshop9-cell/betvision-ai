import { useState } from "react";
import {
  useListBets, getListBetsQueryKey, useUpdateBet, useDeleteBet,
  useListMatches, getListMatchesQueryKey, useCreateBet,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, PlusCircle, Trash2, CheckCircle2, XCircle, BookOpen, TrendingUp, TrendingDown } from "lucide-react";
import { useLanguage } from "@/i18n";

const SPORT_EMOJIS: Record<string, string> = { Football: "⚽", Basketball: "🏀", Tennis: "🎾" };

function inputClass() {
  return "w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all duration-200";
}

export default function Bets() {
  const { tr } = useLanguage();
  const queryClient = useQueryClient();
  const { data: bets, isLoading } = useListBets({ query: { queryKey: getListBetsQueryKey() } });
  const { data: matches } = useListMatches(undefined, { query: { queryKey: getListMatchesQueryKey() } });
  const updateBet = useUpdateBet();
  const deleteBet = useDeleteBet();
  const createBet = useCreateBet();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ matchId: "", amount: "", odds: "", outcome: "", notes: "" });
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  const STATUS_CONFIG = {
    pending: { label: tr.bets.statuses.pending, color: "#F5C140", bg: "rgba(245,193,64,0.08)", border: "rgba(245,193,64,0.25)" },
    won: { label: tr.bets.statuses.won, color: "hsl(152,100%,50%)", bg: "rgba(0,255,135,0.08)", border: "rgba(0,255,135,0.25)" },
    lost: { label: tr.bets.statuses.lost, color: "hsl(0,84%,60%)", bg: "rgba(255,60,60,0.08)", border: "rgba(255,60,60,0.2)" },
    void: { label: tr.bets.statuses.void, color: "hsl(215,20%,50%)", bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.1)" },
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "hsl(210,40%,96%)",
  };
  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = "rgba(0,255,135,0.4)";
    e.target.style.boxShadow = "0 0 0 3px rgba(0,255,135,0.07)";
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = "rgba(255,255,255,0.09)";
    e.target.style.boxShadow = "none";
  };

  function handleSettleBet(id: number, status: "won" | "lost" | "void", amount: number, odds: number) {
    const profit = status === "won" ? Math.round((amount * odds - amount) * 100) / 100 : status === "lost" ? -amount : 0;
    updateBet.mutate(
      { id, data: { status, profit: status === "void" ? null : profit } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() }) }
    );
  }

  function handleDelete(id: number) {
    deleteBet.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() }) });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.matchId || !form.amount || !form.odds || !form.outcome) {
      setFormError(tr.bets.fillRequired);
      return;
    }
    setFormError("");
    createBet.mutate(
      {
        data: {
          matchId: parseInt(form.matchId),
          amount: parseFloat(form.amount),
          odds: parseFloat(form.odds),
          outcome: form.outcome,
          notes: form.notes || null,
        },
      },
      {
        onSuccess: () => {
          setFormSuccess(true);
          setForm({ matchId: "", amount: "", odds: "", outcome: "", notes: "" });
          queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() });
          setTimeout(() => { setFormSuccess(false); setShowForm(false); }, 1500);
        },
        onError: () => setFormError(tr.bets.failedCreate),
      }
    );
  }

  const upcomingMatches = matches?.filter((m) => m.status === "upcoming") ?? [];
  const wonBets = bets?.filter((b) => b.status === "won").length ?? 0;
  const lostBets = bets?.filter((b) => b.status === "lost").length ?? 0;
  const pendingBets = bets?.filter((b) => b.status === "pending").length ?? 0;
  const totalProfit = bets?.reduce((sum, b) => sum + (b.profit ?? 0), 0) ?? 0;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-1 w-5 rounded-full bg-primary" style={{ boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
              <span className="text-xs font-semibold tracking-widest uppercase text-primary">{tr.bets.betTracker}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{tr.bets.myWagers}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{tr.bets.subtitle}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
            style={{
              background: showForm ? "rgba(255,255,255,0.07)" : "hsl(152,100%,50%)",
              color: showForm ? "hsl(215,20%,60%)" : "hsl(222,47%,4%)",
              boxShadow: showForm ? "none" : "0 0 20px rgba(0,255,135,0.3)",
            }}
          >
            <PlusCircle className="h-4 w-4" />
            {showForm ? tr.bets.cancel : tr.bets.newBet}
          </motion.button>
        </div>
      </motion.div>

      {/* Quick stats */}
      {bets && bets.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {[
            { label: tr.bets.totalPnl, value: `${totalProfit >= 0 ? "+" : ""}$${totalProfit.toFixed(2)}`, color: totalProfit >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)", bg: totalProfit >= 0 ? "rgba(0,255,135,0.06)" : "rgba(255,60,60,0.06)" },
            { label: tr.bets.won, value: wonBets.toString(), color: "hsl(152,100%,50%)", bg: "rgba(0,255,135,0.06)" },
            { label: tr.bets.lost, value: lostBets.toString(), color: "hsl(0,84%,60%)", bg: "rgba(255,60,60,0.06)" },
            { label: tr.bets.pending, value: pendingBets.toString(), color: "#F5C140", bg: "rgba(245,193,64,0.06)" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl p-4"
              style={{ background: s.bg, border: `1px solid ${s.color}22` }}>
              <div className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-1">{s.label}</div>
              <div className="text-xl font-mono font-bold" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </motion.div>
      )}

      {/* New Bet Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(0,255,135,0.12)",
                boxShadow: "0 0 40px rgba(0,255,135,0.04)",
              }}>
              <div className="px-6 py-4 flex items-center gap-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="font-bold text-sm">{tr.bets.trackNewBet}</span>
              </div>
              <div className="p-6">
                {formSuccess ? (
                  <div className="flex items-center gap-3" style={{ color: "hsl(152,100%,50%)" }}>
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-semibold">{tr.bets.betTracked}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        label: `${tr.bets.match} ${tr.bets.required}`,
                        node: (
                          <select
                            value={form.matchId}
                            onChange={(e) => setForm((f) => ({ ...f, matchId: e.target.value }))}
                            className={inputClass()}
                            style={inputStyle}
                            onFocus={inputFocus}
                            onBlur={inputBlur}
                          >
                            <option value="">{tr.bets.placeholders.match}</option>
                            {upcomingMatches.map((m) => (
                              <option key={m.id} value={m.id}>
                                {SPORT_EMOJIS[m.sport] ?? "🏟️"} {m.homeTeam} vs {m.awayTeam}
                              </option>
                            ))}
                          </select>
                        ),
                      },
                      {
                        label: `${tr.bets.yourPick} ${tr.bets.required}`,
                        node: (
                          <input type="text" value={form.outcome}
                            onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))}
                            placeholder={tr.bets.placeholders.pick}
                            className={inputClass()} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                        ),
                      },
                      {
                        label: `${tr.bets.stake} ${tr.bets.required}`,
                        node: (
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-sm">$</span>
                            <input type="number" min="0.01" step="0.01" value={form.amount}
                              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                              placeholder="100"
                              className={inputClass() + " pl-8"} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                          </div>
                        ),
                      },
                      {
                        label: `${tr.bets.odds} ${tr.bets.required}`,
                        node: (
                          <input type="number" min="1" step="0.01" value={form.odds}
                            onChange={(e) => setForm((f) => ({ ...f, odds: e.target.value }))}
                            placeholder="1.85"
                            className={inputClass() + " font-mono"} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                        ),
                      },
                    ].map(({ label, node }) => (
                      <div key={label}>
                        <label className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground block mb-2">{label}</label>
                        {node}
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground block mb-2">
                        {tr.bets.notes}
                      </label>
                      <input type="text" value={form.notes}
                        onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                        placeholder={tr.bets.placeholders.reasoning}
                        className={inputClass()} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                    </div>
                    {formError && (
                      <p className="text-xs sm:col-span-2" style={{ color: "hsl(0,84%,60%)" }}>{formError}</p>
                    )}
                    <div className="sm:col-span-2 flex gap-3">
                      <button type="submit" disabled={createBet.isPending}
                        className="px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-all"
                        style={{ background: "hsl(152,100%,50%)", color: "hsl(222,47%,4%)", boxShadow: "0 0 20px rgba(0,255,135,0.3)" }}>
                        {createBet.isPending ? tr.bets.saving : tr.bets.saveBet}
                      </button>
                      <button type="button" onClick={() => setShowForm(false)}
                        className="px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
                        style={{ background: "rgba(255,255,255,0.05)", color: "hsl(215,20%,55%)" }}>
                        {tr.bets.cancel}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bets List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />)}
        </div>
      ) : !bets || bets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl text-center"
          style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)" }}>
          <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{tr.bets.noTransactions}</p>
          <button onClick={() => setShowForm(true)} className="mt-4 text-sm font-semibold" style={{ color: "hsl(152,100%,50%)" }}>
            {tr.bets.addFirst}
          </button>
        </div>
      ) : (
        <motion.div
          initial="hidden" animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="space-y-3"
        >
          {bets.map((bet) => {
            const s = STATUS_CONFIG[bet.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
            const emoji = SPORT_EMOJIS[bet.match?.sport ?? ""] ?? "🏟️";
            return (
              <motion.div
                key={bet.id}
                variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0 } }}
                whileHover={{ y: -2 }}
                className="rounded-2xl p-4 relative overflow-hidden transition-all duration-200"
                style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${s.border}`, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-sm">{emoji}</span>
                      <span className="text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-md"
                        style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
                        {s.label}
                      </span>
                      <span className="text-xs text-muted-foreground/60">
                        {bet.match?.sport} · {bet.match?.league}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm mb-1">
                      {bet.match?.homeTeam} <span className="text-muted-foreground font-normal">{tr.common.vs}</span> {bet.match?.awayTeam}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                      <span>{tr.bets.yourPick}: <span className="text-foreground font-semibold">{bet.outcome}</span></span>
                      <span className="text-white/10">·</span>
                      <span className="font-mono font-semibold">${bet.amount.toFixed(2)}</span>
                      <span className="text-white/10">@</span>
                      <span className="font-mono">{bet.odds}x</span>
                    </div>
                    {bet.notes && <p className="text-xs text-muted-foreground/50 mt-1 italic">{bet.notes}</p>}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {bet.profit != null && (
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          {(bet.profit ?? 0) >= 0
                            ? <TrendingUp className="h-3.5 w-3.5" style={{ color: "hsl(152,100%,50%)" }} />
                            : <TrendingDown className="h-3.5 w-3.5" style={{ color: "hsl(0,84%,60%)" }} />
                          }
                          <span className="font-mono font-bold text-base"
                            style={{ color: (bet.profit ?? 0) >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)" }}>
                            {(bet.profit ?? 0) >= 0 ? "+" : ""}${Math.abs(bet.profit ?? 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="text-[10px] text-muted-foreground/50 text-right">{tr.bets.pnl}</div>
                      </div>
                    )}

                    {bet.status === "pending" && (
                      <div className="flex items-center gap-1.5">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleSettleBet(bet.id, "won", bet.amount, bet.odds)}
                          className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                          style={{ background: "rgba(0,255,135,0.1)", border: "1px solid rgba(0,255,135,0.2)" }}
                          title={tr.bets.markWon}
                        >
                          <CheckCircle2 className="h-4 w-4" style={{ color: "hsl(152,100%,50%)" }} />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleSettleBet(bet.id, "lost", bet.amount, bet.odds)}
                          className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                          style={{ background: "rgba(255,60,60,0.1)", border: "1px solid rgba(255,60,60,0.2)" }}
                          title={tr.bets.markLost}
                        >
                          <XCircle className="h-4 w-4" style={{ color: "hsl(0,84%,60%)" }} />
                        </motion.button>
                      </div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(bet.id)}
                      className="h-8 w-8 rounded-xl flex items-center justify-center transition-all text-muted-foreground hover:text-red-400"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                      title={tr.bets.delete}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
