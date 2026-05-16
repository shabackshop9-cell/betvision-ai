import { Component, type ReactNode, type ErrorInfo } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null, errorInfo: null };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    if (import.meta.env.PROD) {
      console.error("[BetVision AI Error]", error, errorInfo);
    }
  }

  reset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ background: "hsl(222,47%,4%)" }}
        >
          <div
            className="max-w-md w-full rounded-2xl overflow-hidden text-center"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,60,60,0.2)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255,60,60,0.06)",
            }}
          >
            <div
              className="px-8 py-6"
              style={{
                background: "linear-gradient(135deg, rgba(255,60,60,0.08), rgba(255,60,60,0.02))",
                borderBottom: "1px solid rgba(255,60,60,0.1)",
              }}
            >
              <div
                className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(255,60,60,0.12)", border: "1px solid rgba(255,60,60,0.2)" }}
              >
                <AlertTriangle className="h-7 w-7" style={{ color: "hsl(0,84%,60%)" }} />
              </div>
              <h1 className="text-xl font-bold text-foreground mb-2">Something went wrong</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                An unexpected error occurred in BetVision AI. Your data is safe.
              </p>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <div className="px-6 py-4 text-left" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2">
                  Error Details (dev only)
                </p>
                <pre
                  className="text-xs overflow-auto max-h-32 rounded-xl p-3"
                  style={{
                    background: "rgba(255,60,60,0.06)",
                    color: "hsl(0,84%,70%)",
                    border: "1px solid rgba(255,60,60,0.1)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {this.state.error.message}
                </pre>
              </div>
            )}

            <div className="px-8 py-6 flex flex-col gap-3">
              <button
                onClick={this.reset}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: "hsl(152,100%,50%)",
                  color: "hsl(222,47%,4%)",
                  boxShadow: "0 0 20px rgba(0,255,135,0.3)",
                }}
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
              <button
                onClick={() => { window.location.href = "/"; }}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  color: "hsl(215,20%,65%)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Home className="h-4 w-4" />
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
