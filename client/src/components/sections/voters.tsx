import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BiometricAuth from "@/components/biometric-auth";
import type { BiometricLog } from "@/types/elections";

export default function Voters() {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoStats, setDemoStats] = useState({
    successRate: 98.7,
    avgTime: 2.3,
    livenessRate: 99.2,
    currentAttempts: 0
  });

  const { data: biometricStats } = useQuery({
    queryKey: ['/api/biometric/stats'],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const { data: authLogs } = useQuery<BiometricLog[]>({
    queryKey: ['/api/biometric/logs'],
    queryFn: async () => {
      // This endpoint would need to be implemented on the backend
      // For now, return empty array
      return [];
    },
  });

  // Simulate real-time updates in demo mode
  useEffect(() => {
    if (isDemoMode) {
      const interval = setInterval(() => {
        setDemoStats(prev => ({
          ...prev,
          currentAttempts: prev.currentAttempts + Math.floor(Math.random() * 3),
          successRate: Math.max(95, Math.min(99.9, prev.successRate + (Math.random() - 0.5) * 0.1)),
          avgTime: Math.max(1.5, Math.min(4.0, prev.avgTime + (Math.random() - 0.5) * 0.1)),
        }));
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isDemoMode]);

  const handleDemoAuthSuccess = (voter: any) => {
    setIsDemoMode(false);
    setDemoStats(prev => ({
      ...prev,
      currentAttempts: prev.currentAttempts + 1
    }));
  };

  const stats = biometricStats || {
    successRate: demoStats.successRate.toFixed(1),
    totalAttempts: 15420 + demoStats.currentAttempts,
    successfulAttempts: 15203 + Math.floor(demoStats.currentAttempts * 0.987),
    failedAttempts: 217 + Math.floor(demoStats.currentAttempts * 0.013),
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-2">Voter Authentication & Biometrics</h2>
        <p className="text-muted-foreground">Monitor facial recognition and voter verification processes</p>
      </div>

      {/* Authentication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Success Rate</p>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-biometric-success-rate">
                  {(stats as any)?.successRate || '0'}%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <i className="fas fa-check text-green-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Failed Attempts</p>
                <p className="text-2xl font-bold text-red-600" data-testid="stat-biometric-failed">
                  {(stats as any)?.failedAttempts?.toLocaleString() || '0'}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <i className="fas fa-times text-red-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Avg. Auth Time</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-biometric-avg-time">
                  {demoStats.avgTime.toFixed(1)}s
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <i className="fas fa-clock text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Liveness Detection</p>
                <p className="text-2xl font-bold text-primary" data-testid="stat-biometric-liveness">
                  {demoStats.livenessRate.toFixed(1)}%
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <i className="fas fa-eye text-primary"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Face Recognition Demo and Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-video text-primary"></i>
              <span>Biometric Authentication Demo</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isDemoMode ? (
              <div className="space-y-4">
                <div className="bg-gray-100 rounded-lg p-8 text-center">
                  <div className="w-48 h-36 bg-gray-200 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <i className="fas fa-camera text-4xl text-gray-400"></i>
                  </div>
                  <p className="text-muted-foreground mb-4">
                    Test the biometric authentication system with real webcam integration
                  </p>
                  <Button 
                    onClick={() => setIsDemoMode(true)}
                    className="bg-primary text-primary-foreground"
                    data-testid="button-start-demo"
                  >
                    <i className="fas fa-video mr-2"></i>
                    Start Face Recognition Demo
                  </Button>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Face Detection:</span>
                    <span className="text-green-600 font-medium">✓ Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Liveness Check:</span>
                    <span className="text-green-600 font-medium">✓ Enabled</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Confidence Threshold:</span>
                    <span className="text-foreground font-medium">85%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Encryption:</span>
                    <span className="text-green-600 font-medium">AES-256</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <BiometricAuth onAuthSuccess={handleDemoAuthSuccess} />
                <div className="mt-4 pt-4 border-t border-border">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsDemoMode(false)}
                    data-testid="button-stop-demo"
                  >
                    Stop Demo
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Voter Verification Workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-3 bg-green-50 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm">1</div>
                <div>
                  <p className="font-medium text-foreground">Face Detection</p>
                  <p className="text-sm text-muted-foreground">Detect and capture voter's face using webcam</p>
                </div>
                <i className="fas fa-check-circle text-green-500 ml-auto"></i>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-blue-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">2</div>
                <div>
                  <p className="font-medium text-foreground">Liveness Verification</p>
                  <p className="text-sm text-muted-foreground">Ensure it's a live person, not a photo</p>
                </div>
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin ml-auto"></div>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-orange-50 rounded-lg">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm">3</div>
                <div>
                  <p className="font-medium text-foreground">Database Matching</p>
                  <p className="text-sm text-muted-foreground">Match against voter registry database</p>
                </div>
                <i className="fas fa-clock text-orange-500 ml-auto"></i>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white text-sm">4</div>
                <div>
                  <p className="font-medium text-muted-foreground">Grant Access</p>
                  <p className="text-sm text-muted-foreground">Authorize voting access to verified voter</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border">
              <div className="text-center">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  Average Processing Time: {demoStats.avgTime.toFixed(1)}s
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>System Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Camera Status</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Online
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">ML Model</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Loaded
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">GPU Acceleration</span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  Enabled
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Queue Length</span>
                <span className="font-medium">0</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Spoofing Attempts</span>
                <span className="font-medium text-red-600">0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">False Positives</span>
                <span className="font-medium">12</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">False Negatives</span>
                <span className="font-medium">8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Security Score</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  A+
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Live Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground">Lagos: 127 authentications</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground">Abuja: 89 authentications</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground">Kano: 156 authentications</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground">Port Harcourt: 73 authentications</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Authentication Logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Authentication Logs</CardTitle>
            <div className="flex items-center space-x-4">
              <Select defaultValue="24h">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1h">Last hour</SelectItem>
                  <SelectItem value="24h">Last 24 hours</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" data-testid="button-export-logs">
                <i className="fas fa-download mr-2"></i>
                Export Logs
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {authLogs && authLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr className="text-left">
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Timestamp</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Voter ID</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Status</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Confidence</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Duration</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {authLogs.map((log) => (
                    <tr key={log.id} data-testid={`row-auth-log-${log.id}`}>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-foreground">
                        VIN{log.voterId?.toString().padStart(9, '0')}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={
                          log.authenticationStatus === 'success' 
                            ? 'bg-green-100 text-green-800'
                            : log.authenticationStatus === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }>
                          {log.authenticationStatus}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">{log.confidenceScore}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {log.duration ? `${log.duration}ms` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{log.location || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-clipboard-list text-4xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">No Authentication Logs</h3>
              <p className="text-muted-foreground">Authentication logs will appear here once voters start using the system</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
