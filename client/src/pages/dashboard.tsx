import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { isUnauthorizedError } from "@/lib/authUtils";
import Overview from "@/components/sections/overview";
import Elections from "@/components/sections/elections";
import Candidates from "@/components/sections/candidates";
import Voters from "@/components/sections/voters";
import Results from "@/components/sections/results";
import Audit from "@/components/sections/audit";

type Section = 'overview' | 'elections' | 'candidates' | 'voters' | 'results' | 'audit';

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<Section>('overview');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const navigation = [
    { id: 'overview', label: 'Overview', icon: 'fas fa-chart-pie' },
    { id: 'elections', label: 'Elections', icon: 'fas fa-ballot' },
    { id: 'candidates', label: 'Candidates', icon: 'fas fa-users' },
    { id: 'voters', label: 'Voter Authentication', icon: 'fas fa-user-check' },
    { id: 'results', label: 'Results', icon: 'fas fa-chart-bar' },
    { id: 'audit', label: 'Audit & Security', icon: 'fas fa-shield-alt' },
  ] as const;

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <Overview />;
      case 'elections':
        return <Elections />;
      case 'candidates':
        return <Candidates />;
      case 'voters':
        return <Voters />;
      case 'results':
        return <Results />;
      case 'audit':
        return <Audit />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-vote-yea text-lg text-primary-foreground"></i>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Nigeria E-Voting System</h1>
                <p className="text-sm text-muted-foreground">Independent National Electoral Commission</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-notifications"
              >
                <i className="fas fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="flex items-center space-x-3 pl-4 border-l border-border">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground" data-testid="text-admin-name">
                    {(user as any)?.firstName && (user as any)?.lastName 
                      ? `${(user as any).firstName} ${(user as any).lastName}`
                      : (user as any)?.email || 'Admin User'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">Chief Electoral Officer</p>
                </div>
                <button 
                  className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center"
                  data-testid="button-user-menu"
                >
                  {(user as any)?.firstName?.[0] || (user as any)?.email?.[0] || 'A'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-card border-r border-border min-h-screen">
          <div className="p-6">
            <div className="space-y-2">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as Section)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors nav-item ${
                    activeSection === item.id ? 'active' : ''
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="absolute bottom-0 w-64 p-6 border-t border-border">
            <Button 
              onClick={() => window.location.href = '/api/logout'}
              variant="ghost"
              className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt w-5"></i>
              <span>Sign Out</span>
            </Button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {renderSection()}
        </main>
      </div>

      <style>{`
        .nav-item {
          color: hsl(0, 0%, 46%);
          transition: all 0.2s ease;
        }
        
        .nav-item:hover {
          color: hsl(0, 0%, 13%);
          background-color: hsl(0, 0%, 96%);
        }
        
        .nav-item.active {
          color: hsl(152, 100%, 27%);
          background-color: hsla(152, 100%, 27%, 0.1);
          font-weight: 500;
        }
        
        .nav-item i {
          width: 20px;
          text-align: center;
        }
      `}</style>
    </div>
  );
}
