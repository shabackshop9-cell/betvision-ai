import { lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { NotificationProvider } from "@/contexts/notifications";
import { FavoritesProvider } from "@/contexts/favorites";
import { LanguageProvider } from "@/i18n";
import { ErrorBoundary } from "@/components/error-boundary";
import { PageLoader } from "@/components/page-loader";

const Dashboard = lazy(() => import("@/pages/dashboard"));
const Predictions = lazy(() => import("@/pages/predictions"));
const PredictionDetail = lazy(() => import("@/pages/prediction-detail"));
const Bets = lazy(() => import("@/pages/bets"));
const Analytics = lazy(() => import("@/pages/analytics"));
const Settings = lazy(() => import("@/pages/settings"));
const NotFound = lazy(() => import("@/pages/not-found"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error instanceof Error && error.message.includes("404")) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/predictions" component={Predictions} />
            <Route path="/predictions/:id" component={PredictionDetail} />
            <Route path="/bets" component={Bets} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

function App() {
  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <NotificationProvider>
          <FavoritesProvider>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <Toaster
                position="top-right"
                gap={8}
                toastOptions={{
                  style: {
                    fontFamily: "Inter, sans-serif",
                    borderRadius: "16px",
                    fontSize: "13px",
                  },
                }}
              />
            </TooltipProvider>
          </FavoritesProvider>
        </NotificationProvider>
      </QueryClientProvider>
    </LanguageProvider>
  );
}

export default App;
