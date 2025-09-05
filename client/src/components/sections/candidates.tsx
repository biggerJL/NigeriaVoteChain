import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Party, Candidate, Election } from "@/types/elections";

interface CandidateWithParty extends Candidate {
  party: Party;
  election: Election;
}

export default function Candidates() {
  const [isCreatePartyOpen, setIsCreatePartyOpen] = useState(false);
  const [isCreateCandidateOpen, setIsCreateCandidateOpen] = useState(false);
  const [partyForm, setPartyForm] = useState({
    name: '',
    abbreviation: '',
    color: '#3b82f6',
  });
  const [candidateForm, setCandidateForm] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    partyId: '',
    electionId: '',
    position: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: parties, isLoading: partiesLoading } = useQuery<Party[]>({
    queryKey: ['/api/parties'],
  });

  const { data: elections } = useQuery<Election[]>({
    queryKey: ['/api/elections'],
  });

  const { data: candidates, isLoading: candidatesLoading } = useQuery<CandidateWithParty[]>({
    queryKey: ['/api/candidates'],
    queryFn: async () => {
      // Since we don't have a direct candidates endpoint, we'll need to fetch by election
      // For now, return empty array - this would need to be implemented on the backend
      return [];
    },
  });

  const createPartyMutation = useMutation({
    mutationFn: async (data: typeof partyForm) => {
      const response = await apiRequest('POST', '/api/parties', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/parties'] });
      setIsCreatePartyOpen(false);
      setPartyForm({ name: '', abbreviation: '', color: '#3b82f6' });
      toast({
        title: "Party Created",
        description: "Political party has been successfully created",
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
        description: error instanceof Error ? error.message : "Failed to create party",
        variant: "destructive",
      });
    },
  });

  const createCandidateMutation = useMutation({
    mutationFn: async (data: typeof candidateForm) => {
      const response = await apiRequest('POST', '/api/candidates', {
        ...data,
        partyId: parseInt(data.partyId),
        electionId: parseInt(data.electionId),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/candidates'] });
      setIsCreateCandidateOpen(false);
      setCandidateForm({
        firstName: '',
        lastName: '',
        middleName: '',
        partyId: '',
        electionId: '',
        position: '',
      });
      toast({
        title: "Candidate Added",
        description: "Candidate has been successfully added",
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
        description: error instanceof Error ? error.message : "Failed to create candidate",
        variant: "destructive",
      });
    },
  });

  const handlePartySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyForm.name || !partyForm.abbreviation) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createPartyMutation.mutate(partyForm);
  };

  const handleCandidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateForm.firstName || !candidateForm.lastName || !candidateForm.partyId || !candidateForm.electionId || !candidateForm.position) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createCandidateMutation.mutate(candidateForm);
  };

  if (partiesLoading || candidatesLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-64"></div>
          </div>
          <div className="flex space-x-4">
            <div className="h-10 bg-gray-200 rounded w-32"></div>
            <div className="h-10 bg-gray-200 rounded w-32"></div>
          </div>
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
          <h2 className="text-2xl font-semibold text-foreground mb-2">Candidate Management</h2>
          <p className="text-muted-foreground">Manage political parties and candidates</p>
        </div>
        <div className="flex space-x-4">
          <Dialog open={isCreatePartyOpen} onOpenChange={setIsCreatePartyOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-add-party">
                <i className="fas fa-users mr-2"></i>
                Add Party
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Political Party</DialogTitle>
              </DialogHeader>
              <form onSubmit={handlePartySubmit} className="space-y-4">
                <div>
                  <Label htmlFor="partyName">Party Name *</Label>
                  <Input
                    id="partyName"
                    value={partyForm.name}
                    onChange={(e) => setPartyForm({ ...partyForm, name: e.target.value })}
                    placeholder="e.g., All Progressives Congress"
                    data-testid="input-party-name"
                  />
                </div>
                <div>
                  <Label htmlFor="abbreviation">Abbreviation *</Label>
                  <Input
                    id="abbreviation"
                    value={partyForm.abbreviation}
                    onChange={(e) => setPartyForm({ ...partyForm, abbreviation: e.target.value.toUpperCase() })}
                    placeholder="e.g., APC"
                    maxLength={10}
                    data-testid="input-party-abbreviation"
                  />
                </div>
                <div>
                  <Label htmlFor="color">Party Color</Label>
                  <Input
                    id="color"
                    type="color"
                    value={partyForm.color}
                    onChange={(e) => setPartyForm({ ...partyForm, color: e.target.value })}
                    data-testid="input-party-color"
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCreatePartyOpen(false)}
                    data-testid="button-cancel-party"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createPartyMutation.isPending}
                    data-testid="button-submit-party"
                  >
                    {createPartyMutation.isPending ? 'Creating...' : 'Create Party'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateCandidateOpen} onOpenChange={setIsCreateCandidateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground" data-testid="button-add-candidate">
                <i className="fas fa-user-plus mr-2"></i>
                Add Candidate
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Candidate</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCandidateSubmit} className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={candidateForm.firstName}
                      onChange={(e) => setCandidateForm({ ...candidateForm, firstName: e.target.value })}
                      placeholder="First name"
                      data-testid="input-candidate-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={candidateForm.lastName}
                      onChange={(e) => setCandidateForm({ ...candidateForm, lastName: e.target.value })}
                      placeholder="Last name"
                      data-testid="input-candidate-last-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="middleName">Middle Name</Label>
                    <Input
                      id="middleName"
                      value={candidateForm.middleName}
                      onChange={(e) => setCandidateForm({ ...candidateForm, middleName: e.target.value })}
                      placeholder="Middle name"
                      data-testid="input-candidate-middle-name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="party">Political Party *</Label>
                    <Select value={candidateForm.partyId} onValueChange={(value) => setCandidateForm({ ...candidateForm, partyId: value })}>
                      <SelectTrigger data-testid="select-candidate-party">
                        <SelectValue placeholder="Select party" />
                      </SelectTrigger>
                      <SelectContent>
                        {parties?.map((party) => (
                          <SelectItem key={party.id} value={party.id.toString()}>
                            {party.abbreviation} - {party.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="election">Election *</Label>
                    <Select value={candidateForm.electionId} onValueChange={(value) => setCandidateForm({ ...candidateForm, electionId: value })}>
                      <SelectTrigger data-testid="select-candidate-election">
                        <SelectValue placeholder="Select election" />
                      </SelectTrigger>
                      <SelectContent>
                        {elections?.map((election) => (
                          <SelectItem key={election.id} value={election.id.toString()}>
                            {election.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="position">Position *</Label>
                  <Input
                    id="position"
                    value={candidateForm.position}
                    onChange={(e) => setCandidateForm({ ...candidateForm, position: e.target.value })}
                    placeholder="e.g., President, Governor, Senator"
                    data-testid="input-candidate-position"
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCreateCandidateOpen(false)}
                    data-testid="button-cancel-candidate"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createCandidateMutation.isPending}
                    data-testid="button-submit-candidate"
                  >
                    {createCandidateMutation.isPending ? 'Adding...' : 'Add Candidate'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Political Parties */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Political Parties</h3>
        {parties && parties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parties.map((party) => (
              <Card key={party.id} className="border" data-testid={`card-party-${party.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: party.color || '#3b82f6' }}
                      >
                        <span className="text-white font-bold">{party.abbreviation}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{party.name}</h4>
                        <p className="text-sm text-muted-foreground">Registered Party</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" data-testid={`button-party-menu-${party.id}`}>
                      <i className="fas fa-ellipsis-v"></i>
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Candidates:</span>
                      <span className="font-medium text-foreground">
                        {candidates?.filter(c => c.partyId === party.id).length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Elections:</span>
                      <span className="font-medium text-foreground">
                        {new Set(candidates?.filter(c => c.partyId === party.id).map(c => c.electionId)).size || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-users text-4xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">No Political Parties</h3>
              <p className="text-muted-foreground mb-4">Add political parties to register candidates</p>
              <Button onClick={() => setIsCreatePartyOpen(true)} data-testid="button-create-first-party">
                <i className="fas fa-plus mr-2"></i>
                Add First Party
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Candidates Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Candidates</CardTitle>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Parties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Parties</SelectItem>
                  {parties?.map((party) => (
                    <SelectItem key={party.id} value={party.id.toString()}>
                      {party.abbreviation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Elections" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Elections</SelectItem>
                  {elections?.map((election) => (
                    <SelectItem key={election.id} value={election.id.toString()}>
                      {election.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {candidates && candidates.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr className="text-left">
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Candidate</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Party</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Election Type</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Position</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Status</th>
                    <th className="px-6 py-3 text-sm font-medium text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {candidates.map((candidate) => (
                    <tr key={candidate.id} data-testid={`row-candidate-${candidate.id}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium">
                              {candidate.firstName[0]}{candidate.lastName[0]}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {candidate.firstName} {candidate.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">ID: {candidate.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant="secondary"
                          style={{ 
                            backgroundColor: candidate.party?.color + '20' || undefined,
                            color: candidate.party?.color || undefined 
                          }}
                        >
                          {candidate.party?.abbreviation}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground capitalize">
                        {candidate.election?.type.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{candidate.position}</td>
                      <td className="px-6 py-4">
                        <Badge className={candidate.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {candidate.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-edit-candidate-${candidate.id}`}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-view-candidate-${candidate.id}`}>
                            View
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-remove-candidate-${candidate.id}`}>
                            Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-user-plus text-4xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">No Candidates Found</h3>
              <p className="text-muted-foreground mb-4">Add candidates to participate in elections</p>
              <Button onClick={() => setIsCreateCandidateOpen(true)} data-testid="button-add-first-candidate">
                <i className="fas fa-plus mr-2"></i>
                Add First Candidate
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
