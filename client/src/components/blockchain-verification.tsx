import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CryptoService } from "@/services/crypto";

interface VerificationResult {
  verified: boolean;
  status: string;
  blockNumber?: number;
  timestamp?: string;
  election?: string;
  error?: string;
}

export default function BlockchainVerification() {
  const [voteHash, setVoteHash] = useState('');
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const { toast } = useToast();

  const verificationMutation = useMutation({
    mutationFn: async (hash: string) => {
      const response = await apiRequest('POST', '/api/blockchain/verify', { voteHash: hash });
      return response.json();
    },
    onSuccess: (data) => {
      setVerificationResult(data);
      if (data.verified) {
        toast({
          title: "Vote Verified",
          description: "Vote successfully verified on blockchain",
          variant: "default",
        });
      } else {
        toast({
          title: "Verification Failed",
          description: data.status || "Vote hash not found",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Verification Error",
        description: error instanceof Error ? error.message : "Failed to verify vote",
        variant: "destructive",
      });
      setVerificationResult({
        verified: false,
        status: "Verification error occurred",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    },
  });

  const handleVerify = () => {
    if (!voteHash.trim()) {
      toast({
        title: "Invalid Input",
        description: "Please enter a vote hash to verify",
        variant: "destructive",
      });
      return;
    }

    if (!CryptoService.isValidVoteHash(voteHash)) {
      toast({
        title: "Invalid Hash Format",
        description: "Please enter a valid 64-character SHA-256 hash",
        variant: "destructive",
      });
      return;
    }

    setVerificationResult(null);
    verificationMutation.mutate(voteHash);
  };

  const handleClearResults = () => {
    setVoteHash('');
    setVerificationResult(null);
  };

  const generateSampleHash = async () => {
    const sampleData = `sample-vote-${Date.now()}`;
    const hash = await CryptoService.generateHash(sampleData);
    setVoteHash(hash);
    setVerificationResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="voteHashInput">Vote Receipt Hash (SHA-256)</Label>
          <div className="flex mt-2 space-x-2">
            <Input
              id="voteHashInput"
              value={voteHash}
              onChange={(e) => setVoteHash(e.target.value)}
              placeholder="Enter 64-character SHA-256 hash..."
              className="flex-1 font-mono text-sm"
              maxLength={64}
              data-testid="input-verification-hash"
            />
            <Button 
              onClick={handleVerify}
              disabled={verificationMutation.isPending || !voteHash.trim()}
              data-testid="button-verify-hash"
            >
              {verificationMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <i className="fas fa-search mr-2"></i>
                  Verify
                </>
              )}
            </Button>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-muted-foreground">
              Hash length: {voteHash.length}/64 characters
            </p>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={generateSampleHash}
                data-testid="button-generate-sample"
              >
                Generate Sample
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleClearResults}
                data-testid="button-clear-results"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Result */}
      {verificationResult && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Verification Result</h3>
              <Badge 
                className={
                  verificationResult.verified 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }
                data-testid="badge-verification-status"
              >
                {verificationResult.verified ? '✓ Verified' : '✗ Not Verified'}
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-muted-foreground font-medium">Status:</span>
                <span className={`font-medium ${
                  verificationResult.verified ? 'text-green-600' : 'text-red-600'
                }`} data-testid="text-verification-status">
                  {verificationResult.status}
                </span>
              </div>

              {verificationResult.verified && (
                <>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-muted-foreground font-medium">Block Number:</span>
                    <span className="font-mono text-foreground" data-testid="text-block-number">
                      {verificationResult.blockNumber?.toLocaleString() || 'N/A'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-muted-foreground font-medium">Timestamp:</span>
                    <span className="font-mono text-foreground" data-testid="text-verification-timestamp">
                      {verificationResult.timestamp 
                        ? new Date(verificationResult.timestamp).toLocaleString()
                        : 'N/A'
                      }
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-muted-foreground font-medium">Election:</span>
                    <span className="text-foreground" data-testid="text-verification-election">
                      {verificationResult.election || 'Presidential Election 2027'}
                    </span>
                  </div>
                </>
              )}

              {verificationResult.error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-exclamation-triangle text-red-600"></i>
                    <span className="text-red-800 font-medium">Error Details:</span>
                  </div>
                  <p className="text-red-700 text-sm mt-1" data-testid="text-verification-error">
                    {verificationResult.error}
                  </p>
                </div>
              )}
            </div>

            {verificationResult.verified && (
              <div className="mt-6 pt-4 border-t border-border">
                <div className="flex items-center justify-center space-x-2 text-green-600">
                  <i className="fas fa-shield-check text-lg"></i>
                  <span className="font-medium">Vote integrity confirmed on blockchain</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Information Panel */}
      <Card>
        <CardContent className="p-6">
          <h4 className="font-medium text-foreground mb-3">How Blockchain Verification Works</h4>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start space-x-3">
              <i className="fas fa-check-circle text-green-600 mt-0.5"></i>
              <div>
                <p className="font-medium text-foreground">Immutable Records</p>
                <p>Each vote is hashed and stored permanently on the blockchain, making it tamper-proof.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-link text-blue-600 mt-0.5"></i>
              <div>
                <p className="font-medium text-foreground">Cryptographic Proof</p>
                <p>SHA-256 hashing ensures vote integrity and provides mathematical proof of authenticity.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-eye text-purple-600 mt-0.5"></i>
              <div>
                <p className="font-medium text-foreground">Public Verification</p>
                <p>Anyone can verify votes using the receipt hash without revealing voter identity.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
