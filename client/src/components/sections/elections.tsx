import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Election } from "@/types/elections";

export default function Elections() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    description: '',
    startDate: '',
    endDate: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: elections, isLoading } = useQuery<Election[]>({
    queryKey: ['/api/elections'],
  });

  const createElectionMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest('POST', '/api/elections', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/elections'] });
      setIsCreateDialogOpen(false);
      setFormData({ name: '', type: '', description: '', startDate: '', endDate: '' });
      toast({
        title: "Election Created",
        description: "Election has been successfully created",
        variant: "default",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create election",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest('PATCH', `/api/elections/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/elections'] });
      toast({
        title: "Status Updated",
        description: "Election status has been updated",
        variant: "default",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update status",
        variant: "destructive",
      });
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type || !formData.startDate || !formData.endDate) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createElectionMutation.mutate(formData);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getElectionTypeIcon = (type: string) => {
    switch (type) {
      case 'presidential': return 'fas fa-flag';
      case 'gubernatorial': return 'fas fa-building';
      case 'national_assembly': return 'fas fa-landmark';
      case 'state_assembly': return 'fas fa-users';
      case 'local_government': return 'fas fa-home';
      default: return 'fas fa-ballot';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-64"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-32"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-48 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground mb-2">Election Management</h2>
          <p className="text-muted-foreground">Create, configure, and manage elections</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground" data-testid="button-create-election">
              <i className="fas fa-plus mr-2"></i>
              Create New Election
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Election</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Election Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Presidential Election 2027"
                    data-testid="input-election-name"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Election Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger data-testid="select-election-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="presidential">Presidential</SelectItem>
                      <SelectItem value="gubernatorial">Gubernatorial</SelectItem>
                      <SelectItem value="national_assembly">National Assembly</SelectItem>
                      <SelectItem value="state_assembly">State Assembly</SelectItem>
                      <SelectItem value="local_government">Local Government</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Election description..."
                  data-testid="textarea-election-description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    data-testid="input-end-date"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreateDialogOpen(false)}
                  data-testid="button-cancel-election"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createElectionMutation.isPending}
                  data-testid="button-submit-election"
                >
                  {createElectionMutation.isPending ? 'Creating...' : 'Create Election'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Election Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <i className="fas fa-flag text-primary text-lg"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Presidential Election</h3>
            <p className="text-muted-foreground text-sm mb-4">National-level presidential election with multiple candidates</p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-600 font-medium">
                {elections?.filter(e => e.type === 'presidential' && e.status === 'active').length || 0} Active
              </span>
              <span className="text-muted-foreground">
                {elections?.filter(e => e.type === 'presidential').length || 0} Total
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
              <i className="fas fa-building text-accent text-lg"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Gubernatorial</h3>
            <p className="text-muted-foreground text-sm mb-4">State-level gubernatorial elections by state</p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-600 font-medium">
                {elections?.filter(e => e.type === 'gubernatorial' && e.status === 'active').length || 0} Active
              </span>
              <span className="text-muted-foreground">
                {elections?.filter(e => e.type === 'gubernatorial').length || 0} Total
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <i className="fas fa-landmark text-purple-600 text-lg"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">National Assembly</h3>
            <p className="text-muted-foreground text-sm mb-4">Senate and House of Representatives elections</p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-600 font-medium">
                {elections?.filter(e => e.type === 'national_assembly' && e.status === 'active').length || 0} Active
              </span>
              <span className="text-muted-foreground">
                {elections?.filter(e => e.type === 'national_assembly').length || 0} Total
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Elections Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Elections</CardTitle>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="presidential">Presidential</SelectItem>
                  <SelectItem value="gubernatorial">Gubernatorial</SelectItem>
                  <SelectItem value="national_assembly">National Assembly</SelectItem>
                </SelectContent>
              </Select>
              <Input 
                placeholder="Search elections..." 
                className="w-64"
                data-testid="input-search-elections"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {elections && elections.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr className="text-left">
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Election Name</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Type</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Start Date</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Status</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {elections.map((election) => (
                    <tr key={election.id} data-testid={`row-election-${election.id}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <i className={`${getElectionTypeIcon(election.type)} text-primary`}></i>
                          <div>
                            <p className="font-medium text-foreground">{election.name}</p>
                            <p className="text-sm text-muted-foreground">ID: {election.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground capitalize">
                        {election.type.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(election.startDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={`${getStatusColor(election.status)} capitalize`}>
                          {election.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-edit-${election.id}`}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-view-${election.id}`}>
                            View
                          </Button>
                          {election.status === 'draft' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateStatusMutation.mutate({ id: election.id, status: 'active' })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-start-${election.id}`}
                            >
                              Start
                            </Button>
                          )}
                          {election.status === 'active' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateStatusMutation.mutate({ id: election.id, status: 'completed' })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-close-${election.id}`}
                            >
                              Close
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-ballot text-4xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">No Elections Found</h3>
              <p className="text-muted-foreground mb-4">Create your first election to get started</p>
              <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-election">
                <i className="fas fa-plus mr-2"></i>
                Create First Election
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
