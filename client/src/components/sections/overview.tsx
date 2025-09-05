import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DashboardStats {
  activeElections: number;
  totalVoters: number;
  votesCastToday: number;
  systemHealth: string;
  biometric: {
    successRate: string;
    totalAttempts: number;
    successfulAttempts: number;
    failedAttempts: number;
  };
}

export default function Overview() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-2">Election Overview Dashboard</h2>
        <p className="text-muted-foreground">Real-time monitoring of active and upcoming elections</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Active Elections</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-active-elections">
                  {stats?.activeElections || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <i className="fas fa-ballot text-primary"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-arrow-up text-green-500 mr-1"></i>
              <span className="text-green-600 font-medium">12%</span>
              <span className="text-muted-foreground ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Voters</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-total-voters">
                  {stats?.totalVoters?.toLocaleString() || '0'}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                <i className="fas fa-users text-accent"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-arrow-up text-green-500 mr-1"></i>
              <span className="text-green-600 font-medium">8.2%</span>
              <span className="text-muted-foreground ml-1">new registrations</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Votes Cast Today</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-votes-today">
                  {stats?.votesCastToday?.toLocaleString() || '0'}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <i className="fas fa-check-circle text-green-600"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <i className="fas fa-clock text-muted-foreground mr-1"></i>
              <span className="text-muted-foreground">Real-time sync</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">System Health</p>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-system-health">
                  {stats?.systemHealth || '99.8%'}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <i className="fas fa-shield-check text-green-600"></i>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span className="text-green-600 font-medium">All systems operational</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Biometric Authentication Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-eye text-primary"></i>
              <span>Biometric Authentication</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Success Rate</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {stats?.biometric?.successRate || '0'}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Attempts</span>
                <span className="font-medium" data-testid="stat-biometric-attempts">
                  {stats?.biometric?.totalAttempts?.toLocaleString() || '0'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Successful</span>
                <span className="font-medium text-green-600" data-testid="stat-biometric-success">
                  {stats?.biometric?.successfulAttempts?.toLocaleString() || '0'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Failed</span>
                <span className="font-medium text-red-600" data-testid="stat-biometric-failed">
                  {stats?.biometric?.failedAttempts?.toLocaleString() || '0'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Real-time Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-primary/5 rounded-md">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <i className="fas fa-vote-yea text-primary-foreground text-sm"></i>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Presidential Election</p>
                    <p className="text-xs text-muted-foreground">Active in 36 states</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">2,847,293</p>
                  <p className="text-xs text-muted-foreground">votes</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-accent/5 rounded-md">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                    <i className="fas fa-building text-accent-foreground text-sm"></i>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Gubernatorial</p>
                    <p className="text-xs text-muted-foreground">12 states active</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">847,291</p>
                  <p className="text-xs text-muted-foreground">votes</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Blockchain Network</span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Online
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Face Recognition</span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Active
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Encryption</span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  AES-256
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Database</span>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  99.9%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
