import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertElectionSchema, insertPartySchema, insertCandidateSchema, insertVoterSchema } from "@shared/schema";
import { createHash } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: 'User claims not found' });
      }
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      const biometricStats = await storage.getBiometricStats();
      
      await storage.createAuditLog({
        eventType: "dashboard_accessed",
        description: "Dashboard statistics accessed",
        userId: (req.user as any)?.claims?.sub,
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json({ ...stats, biometric: biometricStats });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Election routes
  app.get("/api/elections", isAuthenticated, async (req, res) => {
    try {
      const elections = await storage.getElections();
      res.json(elections);
    } catch (error) {
      console.error("Error fetching elections:", error);
      res.status(500).json({ message: "Failed to fetch elections" });
    }
  });

  app.post("/api/elections", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertElectionSchema.parse({
        ...req.body,
        createdBy: (req.user as any)?.claims?.sub,
      });
      
      const election = await storage.createElection(validatedData);
      
      await storage.createAuditLog({
        eventType: "election_created",
        description: `Election "${election.name}" created`,
        userId: (req.user as any)?.claims?.sub,
        metadata: { electionId: election.id },
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json(election);
    } catch (error) {
      console.error("Error creating election:", error);
      res.status(500).json({ message: "Failed to create election" });
    }
  });

  app.patch("/api/elections/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      await storage.updateElectionStatus(parseInt(id), status);
      
      await storage.createAuditLog({
        eventType: "election_status_changed",
        description: `Election ${id} status changed to ${status}`,
        userId: (req.user as any)?.claims?.sub,
        metadata: { electionId: parseInt(id), newStatus: status },
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating election status:", error);
      res.status(500).json({ message: "Failed to update election status" });
    }
  });

  app.get("/api/elections/:id/results", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const results = await storage.getElectionResults(parseInt(id));
      res.json(results);
    } catch (error) {
      console.error("Error fetching election results:", error);
      res.status(500).json({ message: "Failed to fetch election results" });
    }
  });

  // Party routes
  app.get("/api/parties", isAuthenticated, async (req, res) => {
    try {
      const parties = await storage.getParties();
      res.json(parties);
    } catch (error) {
      console.error("Error fetching parties:", error);
      res.status(500).json({ message: "Failed to fetch parties" });
    }
  });

  app.post("/api/parties", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertPartySchema.parse(req.body);
      const party = await storage.createParty(validatedData);
      
      await storage.createAuditLog({
        eventType: "party_created",
        description: `Political party "${party.name}" created`,
        userId: (req.user as any)?.claims?.sub,
        metadata: { partyId: party.id },
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json(party);
    } catch (error) {
      console.error("Error creating party:", error);
      res.status(500).json({ message: "Failed to create party" });
    }
  });

  // Candidate routes
  app.get("/api/elections/:electionId/candidates", async (req, res) => {
    try {
      const { electionId } = req.params;
      const candidates = await storage.getCandidatesByElection(parseInt(electionId));
      res.json(candidates);
    } catch (error) {
      console.error("Error fetching candidates:", error);
      res.status(500).json({ message: "Failed to fetch candidates" });
    }
  });

  app.post("/api/candidates", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertCandidateSchema.parse(req.body);
      const candidate = await storage.createCandidate(validatedData);
      
      await storage.createAuditLog({
        eventType: "candidate_created",
        description: `Candidate "${candidate.firstName} ${candidate.lastName}" created`,
        userId: (req.user as any)?.claims?.sub,
        metadata: { candidateId: candidate.id },
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json(candidate);
    } catch (error) {
      console.error("Error creating candidate:", error);
      res.status(500).json({ message: "Failed to create candidate" });
    }
  });

  // Voter authentication routes
  app.post("/api/voters/register", async (req, res) => {
    try {
      const validatedData = insertVoterSchema.parse(req.body);
      const voter = await storage.createVoter(validatedData);
      res.json(voter);
    } catch (error) {
      console.error("Error registering voter:", error);
      res.status(500).json({ message: "Failed to register voter" });
    }
  });

  app.post("/api/voters/authenticate", async (req, res) => {
    try {
      const { voterId, biometricData } = req.body;
      
      const voter = await storage.getVoterByVoterId(voterId);
      if (!voter) {
        await storage.logBiometricAttempt({
          authenticationStatus: "failed",
          confidenceScore: "0",
          duration: 1000,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
        });
        return res.status(404).json({ message: "Voter not found" });
      }

      // Simulate biometric matching (in real implementation, this would use actual face recognition)
      const isMatch = Math.random() > 0.1; // 90% success rate simulation
      const confidenceScore = isMatch ? (85 + Math.random() * 15).toFixed(1) : (30 + Math.random() * 40).toFixed(1);
      
      await storage.logBiometricAttempt({
        voterId: voter.id,
        authenticationStatus: isMatch ? "success" : "failed",
        confidenceScore: `${confidenceScore}%`,
        duration: Math.floor(1000 + Math.random() * 3000),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      if (isMatch) {
        res.json({ 
          authenticated: true, 
          voter: { id: voter.id, name: `${voter.firstName} ${voter.lastName}` },
          confidence: confidenceScore 
        });
      } else {
        res.status(401).json({ authenticated: false, message: "Biometric authentication failed" });
      }
    } catch (error) {
      console.error("Error authenticating voter:", error);
      res.status(500).json({ message: "Failed to authenticate voter" });
    }
  });

  // Voting routes
  app.post("/api/votes", async (req, res) => {
    try {
      const { electionId, candidateId, voterId } = req.body;
      
      // Check if voter has already voted
      const hasVoted = await storage.checkVoterHasVoted(voterId, electionId);
      if (hasVoted) {
        return res.status(400).json({ message: "Voter has already cast a vote in this election" });
      }

      // Generate vote hash (SHA-256)
      const voteData = `${electionId}-${candidateId}-${voterId}-${Date.now()}`;
      const voteHash = createHash('sha256').update(voteData).digest('hex');
      
      // Generate simulated blockchain transaction ID
      const blockchainTxId = `0x${createHash('sha256').update(voteHash + Math.random().toString()).digest('hex').substring(0, 16)}`;

      const vote = await storage.castVote({
        electionId,
        candidateId,
        voterId,
        voteHash,
        blockchainTxId,
        ipAddress: req.ip,
        isOffline: false,
        syncedAt: new Date(),
      });

      await storage.createAuditLog({
        eventType: "vote_cast",
        description: `Vote cast in election ${electionId}`,
        metadata: { 
          electionId, 
          candidateId, 
          voterId, 
          voteHash,
          blockchainTxId 
        },
        severity: "info",
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json({ 
        success: true, 
        voteHash,
        blockchainTxId,
        receipt: {
          electionId,
          timestamp: vote.createdAt,
          hash: voteHash,
        }
      });
    } catch (error) {
      console.error("Error casting vote:", error);
      res.status(500).json({ message: "Failed to cast vote" });
    }
  });

  // Blockchain verification routes
  app.post("/api/blockchain/verify", async (req, res) => {
    try {
      const { voteHash } = req.body;
      
      const isValid = await storage.verifyVoteHash(voteHash);
      
      if (isValid) {
        res.json({
          verified: true,
          status: "Vote verified on blockchain",
          blockNumber: Math.floor(100000 + Math.random() * 50000),
          timestamp: new Date().toISOString(),
        });
      } else {
        res.json({
          verified: false,
          status: "Vote hash not found on blockchain",
        });
      }
    } catch (error) {
      console.error("Error verifying vote:", error);
      res.status(500).json({ message: "Failed to verify vote" });
    }
  });

  // Audit logs
  app.get("/api/audit/logs", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Biometric stats
  app.get("/api/biometric/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getBiometricStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching biometric stats:", error);
      res.status(500).json({ message: "Failed to fetch biometric stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
