import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { NotificationProvider } from "@/contexts/notifications";
import { FavoritesProvider } from "@/contexts/favorites";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Predictions from "@/pages/predictions";
import PredictionDetail from "@/pages/prediction-detail";
import Bets from "@/pages/bets";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/predictions" component={Predictions} />
        <Route path="/predictions/:id" component={PredictionDetail} />
        <Route path="/bets" component={Bets} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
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
  );
}

export default App;
