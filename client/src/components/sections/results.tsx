import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Election, ElectionResult } from "@/types/elections";

export default function Results() {
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');

  const { data: elections } = useQuery<Election[]>({
    queryKey: ['/api/elections'],
    select: (data) => data.filter(election => 
      election.status === 'active' || election.status === 'completed'
    ),
  });

  const { data: results, isLoading: resultsLoading } = useQuery({
    queryKey: ['/api/elections', selectedElectionId, 'results'],
    enabled: !!selectedElectionId,
    queryFn: async () => {
      // Mock data for demonstration
      return {
        results: [
          {
            candidateId: 1,
            candidate: {
              id: 1,
              firstName: "Bola",
              lastName: "Tinubu",
              position: "President",
              party: { name: "All Progressives Congress", abbreviation: "APC", color: "#008000" }
            },
            voteCount: 5847291
          },
          {
            candidateId: 2,
            candidate: {
              id: 2,
              firstName: "Atiku",
              lastName: "Abubakar", 
              position: "President",
              party: { name: "People's Democratic Party", abbreviation: "PDP", color: "#0000FF" }
            },
            voteCount: 4234128
          },
          {
            candidateId: 3,
            candidate: {
              id: 3,
              firstName: "Peter",
              lastName: "Obi",
              position: "President", 
              party: { name: "Labour Party", abbreviation: "LP", color: "#FF0000" }
            },
            voteCount: 2750428
          }
        ],
        totalVotes: 12831847
      };
    },
  });

  const selectedElection = elections?.find(e => e.id.toString() === selectedElectionId);
  const totalVotes = results?.totalVotes || 0;
  const validVotes = totalVotes > 0 ? totalVotes - 15446 : 0; // Mock invalid votes
  const turnoutPercentage = totalVotes > 0 ? ((totalVotes / 19700000) * 100).toFixed(1) : '0'; // Mock registered voters

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-2">Election Results & Analytics</h2>
        <p className="text-muted-foreground">Real-time vote counting and result aggregation</p>
      </div>

      {/* Election Selector */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {selectedElection ? selectedElection.name : 'Select an Election'}
              </h3>
              <p className="text-muted-foreground">
                {selectedElection 
                  ? 'Real-time results from blockchain verification' 
                  : 'Choose an election to view results'
                }
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={selectedElectionId} onValueChange={setSelectedElectionId}>
                <SelectTrigger className="w-64" data-testid="select-election-results">
                  <SelectValue placeholder="Select an election" />
                </SelectTrigger>
                <SelectContent>
                  {elections?.map((election) => (
                    <SelectItem key={election.id} value={election.id.toString()}>
                      {election.name} ({election.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedElectionId && (
                <Button 
                  variant="outline"
                  onClick={() => window.location.reload()}
                  data-testid="button-refresh-results"
                >
                  <i className="fas fa-sync mr-2"></i>
                  Refresh Results
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedElectionId && (
        <>
          {/* Vote Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-vote-yea text-primary text-xl"></i>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-total-votes">
                    {totalVotes.toLocaleString()}
                  </p>
                  <p className="text-muted-foreground text-sm">Total Votes Cast</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-check-double text-green-600 text-xl"></i>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-valid-votes">
                    {validVotes.toLocaleString()}
                  </p>
                  <p className="text-muted-foreground text-sm">Valid Votes</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-times-circle text-red-600 text-xl"></i>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-invalid-votes">
                    15,446
                  </p>
                  <p className="text-muted-foreground text-sm">Invalid Votes</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-percentage text-blue-600 text-xl"></i>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-turnout">
                    {turnoutPercentage}%
                  </p>
                  <p className="text-muted-foreground text-sm">Voter Turnout</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results and Leading Candidates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Vote Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {resultsLoading ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading results...</p>
                  </div>
                ) : results ? (
                  <div className="space-y-4">
                    {results.results.map((result: any, index: number) => {
                      const percentage = ((result.voteCount / totalVotes) * 100).toFixed(1);
                      return (
                        <div key={result.candidateId} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">
                              {result.candidate.firstName} {result.candidate.lastName} ({result.candidate.party.abbreviation})
                            </span>
                            <span className="text-sm font-bold">{percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div 
                              className="h-3 rounded-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: result.candidate.party.color || '#3b82f6'
                              }}
                            ></div>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {result.voteCount.toLocaleString()} votes
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-chart-pie text-4xl text-muted-foreground mb-4"></i>
                    <p className="text-muted-foreground">No results available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Leading Candidates</CardTitle>
              </CardHeader>
              <CardContent>
                {results && (
                  <div className="space-y-4">
                    {results.results.slice(0, 3).map((result: any, index: number) => {
                      const percentage = ((result.voteCount / totalVotes) * 100).toFixed(1);
                      const isLeading = index === 0;
                      
                      return (
                        <div 
                          key={result.candidateId} 
                          className={`flex items-center justify-between p-4 rounded-lg border ${
                            isLeading ? 'bg-primary/5 border-primary/20' : 'bg-muted/20'
                          }`}
                          data-testid={`candidate-result-${result.candidateId}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div 
                              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                              style={{ backgroundColor: result.candidate.party.color }}
                            >
                              {result.candidate.firstName[0]}{result.candidate.lastName[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">
                                {result.candidate.firstName} {result.candidate.lastName}
                              </p>
                              <p className="text-sm text-muted-foreground">{result.candidate.party.name}</p>
                              {isLeading && (
                                <Badge variant="secondary" className="mt-1 bg-primary/10 text-primary">
                                  Leading
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-xl font-bold ${isLeading ? 'text-primary' : 'text-foreground'}`}>
                              {result.voteCount.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">{percentage}%</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* State-by-State Results */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>State-by-State Results</CardTitle>
                <div className="flex items-center space-x-4">
                  <Button variant="outline" size="sm" data-testid="button-export-csv">
                    <i className="fas fa-file-csv mr-2"></i>
                    Export CSV
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-export-pdf">
                    <i className="fas fa-file-pdf mr-2"></i>
                    Export PDF
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary">
                    <tr className="text-left">
                      <th className="px-6 py-3 text-sm font-medium text-foreground">State</th>
                      <th className="px-6 py-3 text-sm font-medium text-foreground">Registered Voters</th>
                      <th className="px-6 py-3 text-sm font-medium text-foreground">Votes Cast</th>
                      <th className="px-6 py-3 text-sm font-medium text-foreground">Turnout</th>
                      <th className="px-6 py-3 text-sm font-medium text-foreground">Leading Candidate</th>
                      <th className="px-6 py-3 text-sm font-medium text-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      { state: 'Lagos', registered: 6571092, cast: 4286417, leading: 'B.A. Tinubu', party: 'APC', status: 'Complete' },
                      { state: 'Kano', registered: 5921370, cast: 3847293, leading: 'A. Abubakar', party: 'PDP', status: 'In Progress' },
                      { state: 'Rivers', registered: 3245671, cast: 2184290, leading: 'P. Obi', party: 'LP', status: 'Complete' },
                      { state: 'Kaduna', registered: 4128394, cast: 2847392, leading: 'B.A. Tinubu', party: 'APC', status: 'Complete' },
                      { state: 'Oyo', registered: 3894027, cast: 2394857, leading: 'A. Abubakar', party: 'PDP', status: 'Complete' },
                    ].map((row, index) => {
                      const turnout = ((row.cast / row.registered) * 100).toFixed(1);
                      return (
                        <tr key={index} data-testid={`row-state-${row.state.toLowerCase()}`}>
                          <td className="px-6 py-4 font-medium text-foreground">{row.state}</td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {row.registered.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-foreground">
                            {row.cast.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-foreground">{turnout}%</td>
                          <td className="px-6 py-4 text-sm">
                            <Badge 
                              variant="secondary"
                              className={
                                row.party === 'APC' ? 'bg-green-100 text-green-800' :
                                row.party === 'PDP' ? 'bg-blue-100 text-blue-800' :
                                'bg-red-100 text-red-800'
                              }
                            >
                              {row.leading}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <Badge className={
                              row.status === 'Complete' 
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }>
                              {row.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!selectedElectionId && (
        <Card>
          <CardContent className="text-center py-12">
            <i className="fas fa-chart-bar text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold mb-2">No Election Selected</h3>
            <p className="text-muted-foreground">Please select an election from the dropdown above to view results</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
