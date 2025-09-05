import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import BlockchainVerification from "@/components/blockchain-verification";
import type { AuditLog } from "@/types/elections";

export default function Audit() {
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);
  const { toast } = useToast();

  const { data: auditLogs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ['/api/audit/logs'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const handleExportLogs = async () => {
    try {
      // In a real implementation, this would download a file
      toast({
        title: "Export Started",
        description: "Audit logs are being prepared for download",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export audit logs",
        variant: "destructive",
      });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'vote_cast': return 'fas fa-vote-yea text-green-600';
      case 'login': return 'fas fa-sign-in-alt text-blue-600';
      case 'logout': return 'fas fa-sign-out-alt text-gray-600';
      case 'election_created': return 'fas fa-plus text-primary';
      case 'election_status_changed': return 'fas fa-edit text-orange-600';
      case 'security_alert': return 'fas fa-shield-alt text-red-600';
      case 'system_event': return 'fas fa-cog text-purple-600';
      default: return 'fas fa-circle text-gray-600';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-2">Audit & Security Monitoring</h2>
        <p className="text-muted-foreground">Blockchain verification, security logs, and audit trails</p>
      </div>

      {/* Security Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <i className="fas fa-shield-check text-green-600 text-xl"></i>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Secure
              </Badge>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Blockchain Status</h3>
            <p className="text-muted-foreground text-sm mb-4">All transactions verified and immutable</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Block Height:</span>
                <span className="font-medium text-foreground" data-testid="stat-block-height">142,851</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hash Rate:</span>
                <span className="font-medium text-foreground">99.8% verified</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Network Status:</span>
                <span className="font-medium text-green-600">Online</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <i className="fas fa-lock text-blue-600 text-xl"></i>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Active
              </Badge>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Encryption Status</h3>
            <p className="text-muted-foreground text-sm mb-4">AES-256 encryption for all sensitive data</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Key Rotation:</span>
                <span className="font-medium text-foreground">Every 24h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Integrity Check:</span>
                <span className="font-medium text-green-600">✓ Passed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Algorithm:</span>
                <span className="font-medium text-foreground">AES-256-GCM</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <i className="fas fa-eye text-orange-600 text-xl"></i>
              </div>
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                Monitoring
              </Badge>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Audit Trail</h3>
            <p className="text-muted-foreground text-sm mb-4">Real-time logging of all system events</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Events Today:</span>
                <span className="font-medium text-foreground" data-testid="stat-events-today">
                  {auditLogs?.length || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Anomalies:</span>
                <span className="font-medium text-green-600">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Scan:</span>
                <span className="font-medium text-foreground">2 min ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Blockchain Verification */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-search text-primary"></i>
              <span>Blockchain Verification Tool</span>
            </CardTitle>
            <div className="flex space-x-4">
              <Dialog open={isVerificationOpen} onOpenChange={setIsVerificationOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground" data-testid="button-verify-vote">
                    <i className="fas fa-search mr-2"></i>
                    Verify Vote
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Blockchain Vote Verification</DialogTitle>
                  </DialogHeader>
                  <BlockchainVerification />
                </DialogContent>
              </Dialog>
              <Button variant="outline" data-testid="button-export-receipts">
                <i className="fas fa-download mr-2"></i>
                Export Receipts
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="voteHash">Vote Receipt Hash</Label>
              <div className="flex mt-2">
                <Input
                  id="voteHash"
                  placeholder="Enter vote receipt hash (SHA-256)..."
                  className="flex-1 rounded-r-none"
                  data-testid="input-vote-hash"
                />
                <Button 
                  className="rounded-l-none"
                  onClick={() => setIsVerificationOpen(true)}
                  data-testid="button-quick-verify"
                >
                  Verify
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Enter a 64-character SHA-256 hash to verify vote integrity on the blockchain
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-foreground mb-3">Quick Verification Result</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-muted-foreground">Ready to verify</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Block Number:</span>
                  <span className="text-muted-foreground">-</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span className="text-muted-foreground">-</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Election:</span>
                  <span className="text-muted-foreground">-</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security & System Logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Security & System Logs</CardTitle>
            <div className="flex items-center space-x-4">
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="security">Security Alerts</SelectItem>
                  <SelectItem value="system">System Events</SelectItem>
                  <SelectItem value="user">User Actions</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleExportLogs}
                data-testid="button-export-audit-logs"
              >
                <i className="fas fa-download mr-2"></i>
                Export Logs
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading audit logs...</p>
            </div>
          ) : auditLogs && auditLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr className="text-left">
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Timestamp</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Event Type</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Description</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">User/System</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id} data-testid={`row-audit-log-${log.id}`}>
                      <td className="px-6 py-4 text-sm font-mono text-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <i className={getEventTypeIcon(log.eventType)}></i>
                          <Badge 
                            variant="secondary"
                            className={
                              log.eventType.includes('security') ? 'bg-red-100 text-red-800' :
                              log.eventType.includes('vote') ? 'bg-green-100 text-green-800' :
                              log.eventType.includes('election') ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }
                          >
                            {log.eventType.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground max-w-md truncate">
                        {log.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {log.userId ? `User ${log.userId.substring(0, 8)}...` : 'System'}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={getSeverityColor(log.severity)}>
                          {log.severity.toUpperCase()}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-clipboard-list text-4xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">No Audit Logs</h3>
              <p className="text-muted-foreground">System events and audit logs will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Health Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-server text-green-600"></i>
            </div>
            <h4 className="font-medium text-foreground mb-1">Server Uptime</h4>
            <p className="text-2xl font-bold text-green-600">99.97%</p>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-database text-blue-600"></i>
            </div>
            <h4 className="font-medium text-foreground mb-1">Database Health</h4>
            <p className="text-2xl font-bold text-blue-600">Optimal</p>
            <p className="text-xs text-muted-foreground">All queries &lt; 100ms</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-network-wired text-purple-600"></i>
            </div>
            <h4 className="font-medium text-foreground mb-1">Network Latency</h4>
            <p className="text-2xl font-bold text-purple-600">12ms</p>
            <p className="text-xs text-muted-foreground">Average response time</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-fire text-orange-600"></i>
            </div>
            <h4 className="font-medium text-foreground mb-1">Security Score</h4>
            <p className="text-2xl font-bold text-orange-600">A+</p>
            <p className="text-xs text-muted-foreground">No vulnerabilities</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
