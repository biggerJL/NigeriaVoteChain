import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Election, Candidate, VoteReceipt } from "@/types/elections";

interface VotingInterfaceProps {
  voterId: number;
  onVoteComplete: (receipt: VoteReceipt) => void;
}

interface CandidateWithParty extends Candidate {
  party: {
    id: number;
    name: string;
    abbreviation: string;
    color?: string;
    createdAt: string;
  };
}

export default function VotingInterface({ voterId, onVoteComplete }: VotingInterfaceProps) {
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const { toast } = useToast();

  // Fetch active elections
  const { data: elections, isLoading: electionsLoading } = useQuery({
    queryKey: ['/api/elections'],
    select: (data: Election[]) => data.filter(election => election.status === 'active'),
  });

  // Fetch candidates for selected election
  const { data: candidates, isLoading: candidatesLoading } = useQuery({
    queryKey: ['/api/elections', selectedElection?.id, 'candidates'],
    enabled: !!selectedElection,
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async (data: { electionId: number; candidateId: number; voterId: number }) => {
      const response = await apiRequest('POST', '/api/votes', data);
      return response.json();
    },
    onSuccess: (data) => {
      const receipt: VoteReceipt = {
        electionId: selectedElection!.id,
        electionName: selectedElection!.name,
        timestamp: new Date().toISOString(),
        hash: data.voteHash,
        blockchainTxId: data.blockchainTxId,
      };
      
      toast({
        title: "Vote Cast Successfully",
        description: "Your vote has been recorded on the blockchain",
        variant: "default",
      });
      
      onVoteComplete(receipt);
    },
    onError: (error) => {
      toast({
        title: "Vote Failed",
        description: error instanceof Error ? error.message : "Failed to cast vote",
        variant: "destructive",
      });
      setIsVoting(false);
    },
  });

  const handleVoteSubmit = async () => {
    if (!selectedElection || !selectedCandidate) {
      toast({
        title: "Selection Required",
        description: "Please select an election and candidate",
        variant: "destructive",
      });
      return;
    }

    setIsVoting(true);
    
    // Simulate vote processing delay
    setTimeout(() => {
      voteMutation.mutate({
        electionId: selectedElection.id,
        candidateId: selectedCandidate,
        voterId,
      });
    }, 2000);
  };

  if (electionsLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading available elections...</p>
      </div>
    );
  }

  if (!elections || elections.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <i className="fas fa-info-circle text-4xl text-muted-foreground mb-4"></i>
          <h3 className="text-lg font-semibold mb-2">No Active Elections</h3>
          <p className="text-muted-foreground">There are currently no active elections available for voting.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Election Selection */}
      {!selectedElection && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Select an Election</h3>
          <div className="grid gap-4">
            {elections.map((election) => (
              <Card 
                key={election.id} 
                className="cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => setSelectedElection(election)}
                data-testid={`card-election-${election.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-lg">{election.name}</h4>
                      <p className="text-muted-foreground capitalize">{election.type.replace('_', ' ')}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Ends: {new Date(election.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="default">Active</Badge>
                      <i className="fas fa-chevron-right text-muted-foreground ml-4"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Candidate Selection */}
      {selectedElection && !isVoting && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold">{selectedElection.name}</h3>
              <p className="text-muted-foreground">Select your preferred candidate</p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setSelectedElection(null)}
              data-testid="button-back-elections"
            >
              Back to Elections
            </Button>
          </div>

          {candidatesLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading candidates...</p>
            </div>
          ) : candidates && Array.isArray(candidates) && candidates.length > 0 ? (
            <div className="space-y-4">
              {(candidates as CandidateWithParty[]).map((candidate: CandidateWithParty) => (
                <Card 
                  key={candidate.id}
                  className={`cursor-pointer transition-all ${
                    selectedCandidate === candidate.id 
                      ? 'border-primary bg-primary/5' 
                      : 'hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedCandidate(candidate.id)}
                  data-testid={`card-candidate-${candidate.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold">
                            {candidate.firstName[0]}{candidate.lastName[0]}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg">
                            {candidate.firstName} {candidate.lastName}
                          </h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                              variant="secondary"
                              style={{ 
                                backgroundColor: candidate.party?.color + '20' || undefined,
                                color: candidate.party?.color || undefined 
                              }}
                            >
                              {candidate.party?.abbreviation}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {candidate.party?.name}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Position: {candidate.position}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {selectedCandidate === candidate.id && (
                          <i className="fas fa-check-circle text-2xl text-primary"></i>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="pt-6 border-t border-border">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {selectedCandidate ? 'Candidate selected. Ready to vote.' : 'Please select a candidate to proceed.'}
                  </div>
                  <Button 
                    onClick={handleVoteSubmit}
                    disabled={!selectedCandidate}
                    className="px-8"
                    data-testid="button-cast-vote"
                  >
                    <i className="fas fa-vote-yea mr-2"></i>
                    Cast Vote
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-users text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No Candidates Available</h3>
                <p className="text-muted-foreground">No candidates have been registered for this election yet.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Vote Processing */}
      {isVoting && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h3 className="text-xl font-semibold mb-2">Processing Your Vote</h3>
            <p className="text-muted-foreground mb-6">
              Encrypting ballot and recording on blockchain...
            </p>
            
            <div className="space-y-3 max-w-md mx-auto">
              <div className="flex items-center space-x-3 text-sm">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Ballot encrypted</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <i className="fas fa-sync fa-spin text-blue-500"></i>
                <span>Recording on blockchain...</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <i className="fas fa-circle"></i>
                <span>Generating receipt</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
