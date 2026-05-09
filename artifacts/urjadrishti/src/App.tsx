import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import SubsidyTracker from "@/pages/SubsidyTracker";
import Appliances from "@/pages/Appliances";
import Events from "@/pages/Events";
import Analytics from "@/pages/Analytics";
import AdminOverview from "@/pages/admin/AdminOverview";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminUserDetail from "@/pages/admin/AdminUserDetail";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminHighRisk from "@/pages/admin/AdminHighRisk";
import AdminSubsidyLoss from "@/pages/admin/AdminSubsidyLoss";
import AdminFraud from "@/pages/admin/AdminFraud";
import AdminMlInsights from "@/pages/admin/AdminMlInsights";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/subsidy">
        <ProtectedRoute><SubsidyTracker /></ProtectedRoute>
      </Route>
      <Route path="/appliances">
        <ProtectedRoute><Appliances /></ProtectedRoute>
      </Route>
      <Route path="/events">
        <ProtectedRoute><Events /></ProtectedRoute>
      </Route>
      <Route path="/analytics">
        <ProtectedRoute><Analytics /></ProtectedRoute>
      </Route>
      <Route path="/admin">
        <AdminRoute><AdminOverview /></AdminRoute>
      </Route>
      <Route path="/admin/users">
        <AdminRoute><AdminUsers /></AdminRoute>
      </Route>
      <Route path="/admin/users/:id">
        {(params) => <AdminRoute><AdminUserDetail id={Number(params.id)} /></AdminRoute>}
      </Route>
      <Route path="/admin/analytics">
        <AdminRoute><AdminAnalytics /></AdminRoute>
      </Route>
      <Route path="/admin/high-risk">
        <AdminRoute><AdminHighRisk /></AdminRoute>
      </Route>
      <Route path="/admin/subsidy-loss">
        <AdminRoute><AdminSubsidyLoss /></AdminRoute>
      </Route>
      <Route path="/admin/fraud">
        <AdminRoute><AdminFraud /></AdminRoute>
      </Route>
      <Route path="/admin/ml-insights">
        <AdminRoute><AdminMlInsights /></AdminRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
