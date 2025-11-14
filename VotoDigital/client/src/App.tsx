import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { wsClient } from "@/lib/websocket";

// Pages
import LoginPage from "@/pages/login";
import AdminDashboard from "@/pages/admin-dashboard";
import VotingPage from "@/pages/voting";
import LedPanel from "@/pages/led-panel";
import TransparencyPortal from "@/pages/transparency";
import SessionsList from "@/pages/sessions-list";
import CreateSession from "@/pages/create-session";
import VereadoresManagement from "@/pages/vereadores-management";
import PresenceRegistration from "@/pages/presence-registration";
import NotFound from "@/pages/not-found";

interface User {
  id: string;
  username: string;
  fullName: string;
  role: "admin" | "vereador";
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check for stored auth token and verify with backend
    const checkAuth = async () => {
      const token = api.auth.getToken();
      if (token) {
        try {
          const userData = await api.auth.getMe();
          setUser(userData);
          // Connect WebSocket after authentication
          wsClient.connect();
        } catch (error) {
          // Token is invalid, clear it
          api.auth.clearToken();
        }
      }
      setIsLoading(false);
    };

    checkAuth();

    return () => {
      wsClient.disconnect();
    };
  }, []);

  const handleLogin = async (username: string, password: string) => {
    const response = await api.auth.login(username, password);
    setUser(response.user);
    
    // Connect WebSocket after successful login
    wsClient.connect();
    
    toast({
      title: "Login realizado com sucesso",
      description: `Bem-vindo, ${response.user.fullName}`,
    });
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      wsClient.disconnect();
      
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado do sistema",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-4">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <LoginPage onLogin={handleLogin} />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={sidebarStyle as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar user={user} onLogout={handleLogout} />
            <div className="flex flex-col flex-1 overflow-hidden">
              <header className="flex items-center justify-between p-4 border-b">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-auto p-6">
                <Router user={user} />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function Router({ user }: { user: User }) {
  if (user.role === "admin") {
    return (
      <Switch>
        <Route path="/" component={AdminDashboard} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/sessions" component={SessionsList} />
        <Route path="/admin/sessions/new" component={CreateSession} />
        <Route path="/admin/vereadores" component={VereadoresManagement} />
        <Route path="/admin/presence" component={PresenceRegistration} />
        <Route path="/led-panel" component={LedPanel} />
        <Route path="/transparency" component={TransparencyPortal} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Vereador routes
  return (
    <Switch>
      <Route path="/" component={VotingPage} />
      <Route path="/voting" component={VotingPage} />
      <Route path="/transparency" component={TransparencyPortal} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default App;
