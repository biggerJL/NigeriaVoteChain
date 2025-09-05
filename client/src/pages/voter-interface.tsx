import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BiometricAuth from "@/components/biometric-auth";
import VotingInterface from "@/components/voting-interface";

type VotingStep = 'authentication' | 'voting' | 'receipt';

interface AuthenticatedVoter {
  id: number;
  name: string;
  confidence: string;
}

export default function VoterInterface() {
  const [currentStep, setCurrentStep] = useState<VotingStep>('authentication');
  const [authenticatedVoter, setAuthenticatedVoter] = useState<AuthenticatedVoter | null>(null);
  const [voteReceipt, setVoteReceipt] = useState<any>(null);

  const handleAuthSuccess = (voter: AuthenticatedVoter) => {
    setAuthenticatedVoter(voter);
    setCurrentStep('voting');
  };

  const handleVoteComplete = (receipt: any) => {
    setVoteReceipt(receipt);
    setCurrentStep('receipt');
  };

  const handleStartOver = () => {
    setCurrentStep('authentication');
    setAuthenticatedVoter(null);
    setVoteReceipt(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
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
                <p className="text-sm text-muted-foreground">Voter Portal</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Progress Steps */}
              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 ${currentStep === 'authentication' ? 'text-primary' : (currentStep === 'voting' || currentStep === 'receipt') ? 'text-green-600' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === 'authentication' ? 'bg-primary text-white' : 
                    (currentStep === 'voting' || currentStep === 'receipt') ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                  }`}>
                    {(currentStep === 'voting' || currentStep === 'receipt') ? '✓' : '1'}
                  </div>
                  <span className="text-sm font-medium">Authentication</span>
                </div>
                
                <div className="w-8 h-px bg-border"></div>
                
                <div className={`flex items-center space-x-2 ${currentStep === 'voting' ? 'text-primary' : currentStep === 'receipt' ? 'text-green-600' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === 'voting' ? 'bg-primary text-white' : 
                    currentStep === 'receipt' ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                  }`}>
                    {currentStep === 'receipt' ? '✓' : '2'}
                  </div>
                  <span className="text-sm font-medium">Vote</span>
                </div>
                
                <div className="w-8 h-px bg-border"></div>
                
                <div className={`flex items-center space-x-2 ${currentStep === 'receipt' ? 'text-primary' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === 'receipt' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                  }`}>
                    3
                  </div>
                  <span className="text-sm font-medium">Receipt</span>
                </div>
              </div>

              <Button 
                onClick={() => window.location.href = '/'}
                variant="ghost"
                data-testid="button-exit"
              >
                Exit
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {currentStep === 'authentication' && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Voter Authentication</h2>
              <p className="text-muted-foreground">Please authenticate using biometric verification to proceed with voting</p>
            </div>
            <BiometricAuth onAuthSuccess={handleAuthSuccess} />
          </div>
        )}

        {currentStep === 'voting' && authenticatedVoter && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Cast Your Vote</h2>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-muted-foreground">Authenticated as:</span>
                <Badge variant="secondary">{authenticatedVoter.name}</Badge>
                <Badge variant="outline">Confidence: {authenticatedVoter.confidence}%</Badge>
              </div>
            </div>
            <VotingInterface 
              voterId={authenticatedVoter.id} 
              onVoteComplete={handleVoteComplete} 
            />
          </div>
        )}

        {currentStep === 'receipt' && voteReceipt && (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check text-2xl text-green-600"></i>
              </div>
              <h2 className="text-2xl font-semibold text-foreground mb-2">Vote Successfully Cast</h2>
              <p className="text-muted-foreground">Your vote has been recorded on the blockchain. Keep your receipt for verification.</p>
            </div>

            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <i className="fas fa-receipt text-primary"></i>
                  <span>Vote Receipt</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Election</label>
                    <p className="font-medium" data-testid="text-receipt-election">{voteReceipt.electionName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Timestamp</label>
                    <p className="font-medium" data-testid="text-receipt-timestamp">
                      {new Date(voteReceipt.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Vote Hash (SHA-256)</label>
                    <p className="font-mono text-sm bg-muted p-2 rounded break-all" data-testid="text-receipt-hash">
                      {voteReceipt.hash}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Blockchain Transaction ID</label>
                    <p className="font-mono text-sm bg-muted p-2 rounded break-all" data-testid="text-receipt-blockchain">
                      {voteReceipt.blockchainTxId}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-green-600">
                      <i className="fas fa-shield-check"></i>
                      <span className="text-sm font-medium">Vote Verified on Blockchain</span>
                    </div>
                    <Button 
                      onClick={handleStartOver}
                      variant="outline"
                      data-testid="button-vote-again"
                    >
                      Vote in Another Election
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
