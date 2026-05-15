import { useState } from "react";
import {
  useListBets,
  getListBetsQueryKey,
  useUpdateBet,
  useDeleteBet,
  useListMatches,
  getListMatchesQueryKey,
  useCreateBet,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, PlusCircle, Trash2, CheckCircle2, XCircle } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  won: "bg-primary/10 text-primary border-primary/30",
  lost: "bg-destructive/10 text-destructive border-destructive/30",
  void: "bg-muted text-muted-foreground border-border",
};

export default function Bets() {
  const queryClient = useQueryClient();
  const { data: bets, isLoading } = useListBets({ query: { queryKey: getListBetsQueryKey() } });
  const { data: matches, isLoading: loadingMatches } = useListMatches(undefined, { query: { queryKey: getListMatchesQueryKey() } });
  const updateBet = useUpdateBet();
  const deleteBet = useDeleteBet();
  const createBet = useCreateBet();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ matchId: "", amount: "", odds: "", outcome: "", notes: "" });
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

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
      setFormError("All required fields must be filled.");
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
        onError: () => setFormError("Failed to create bet. Try again."),
      }
    );
  }

  const upcomingMatches = matches?.filter((m) => m.status === "upcoming") ?? [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bet Tracker</h1>
          <p className="text-muted-foreground mt-1">Track every wager, settle results, and monitor your record.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          New Bet
        </button>
      </div>

      {showForm && (
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base">Track a New Bet</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {formSuccess ? (
              <div className="flex items-center gap-3 text-primary">
                <CheckCircle2 className="h-5 w-5" /> Bet tracked successfully!
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Match *</label>
                  <select
                    value={form.matchId}
                    onChange={(e) => setForm((f) => ({ ...f, matchId: e.target.value }))}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Select match...</option>
                    {upcomingMatches.map((m) => (
                      <option key={m.id} value={m.id}>{m.homeTeam} vs {m.awayTeam} ({m.sport})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Your Pick *</label>
                  <input
                    type="text"
                    value={form.outcome}
                    onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))}
                    placeholder="e.g. Home Win"
                    className="w-full px-3 py-2 bg-muted border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Stake ($) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">$</span>
                    <input
                      type="number" min="0.01" step="0.01"
                      value={form.amount}
                      onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                      placeholder="100"
                      className="w-full pl-7 pr-3 py-2 bg-muted border border-border rounded-md text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Odds *</label>
                  <input
                    type="number" min="1" step="0.01"
                    value={form.odds}
                    onChange={(e) => setForm((f) => ({ ...f, odds: e.target.value }))}
                    placeholder="1.85"
                    className="w-full px-3 py-2 bg-muted border border-border rounded-md text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Notes (optional)</label>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Your reasoning..."
                    className="w-full px-3 py-2 bg-muted border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                {formError && <p className="text-xs text-destructive sm:col-span-2">{formError}</p>}
                <div className="sm:col-span-2 flex gap-3">
                  <button type="submit" disabled={createBet.isPending}
                    className="px-5 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50">
                    {createBet.isPending ? "Saving..." : "Save Bet"}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-5 py-2 bg-muted text-muted-foreground text-sm font-medium rounded-md hover:text-foreground transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : !bets || bets.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No bets tracked yet. Add your first bet above.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bets.map((bet) => (
            <Card key={bet.id} className="bg-card/50 border-border hover:border-border/80 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge className={`text-xs border ${STATUS_STYLES[bet.status]}`} variant="outline">
                        {bet.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{bet.match.sport} · {bet.match.league}</span>
                    </div>
                    <h3 className="font-medium text-sm">
                      {bet.match.homeTeam} vs {bet.match.awayTeam}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Pick: <span className="text-foreground">{bet.outcome}</span>
                      <span className="mx-2 text-border">|</span>
                      <span className="font-mono">${bet.amount.toFixed(2)}</span> @ <span className="font-mono">{bet.odds}</span>
                    </p>
                    {bet.notes && <p className="text-xs text-muted-foreground mt-1 italic">{bet.notes}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {bet.profit !== null && (
                      <div className={`text-right ${bet.profit >= 0 ? "text-primary" : "text-destructive"}`}>
                        <div className="font-mono font-bold">{bet.profit >= 0 ? "+" : ""}{bet.profit.toFixed(2)}</div>
                        <div className="text-xs opacity-70">Profit</div>
                      </div>
                    )}
                    {bet.status === "pending" && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSettleBet(bet.id, "won", bet.amount, bet.odds)}
                          className="p-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                          title="Mark as Won"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleSettleBet(bet.id, "lost", bet.amount, bet.odds)}
                          className="p-1.5 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                          title="Mark as Lost"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => handleDelete(bet.id)}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
