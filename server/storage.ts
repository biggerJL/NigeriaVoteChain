import {
  users,
  elections,
  parties,
  candidates,
  voters,
  votes,
  biometricLogs,
  auditLogs,
  blockchainBlocks,
  type User,
  type UpsertUser,
  type Election,
  type InsertElection,
  type Party,
  type InsertParty,
  type Candidate,
  type InsertCandidate,
  type Voter,
  type InsertVoter,
  type Vote,
  type InsertVote,
  type BiometricLog,
  type InsertBiometricLog,
  type AuditLog,
  type InsertAuditLog,
  type BlockchainBlock,
  type InsertBlockchainBlock,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Election operations
  createElection(election: InsertElection): Promise<Election>;
  getElections(): Promise<Election[]>;
  getElectionById(id: number): Promise<Election | undefined>;
  updateElectionStatus(id: number, status: string): Promise<void>;
  
  // Party operations
  createParty(party: InsertParty): Promise<Party>;
  getParties(): Promise<Party[]>;
  getPartyById(id: number): Promise<Party | undefined>;
  
  // Candidate operations
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  getCandidatesByElection(electionId: number): Promise<Candidate[]>;
  getCandidateById(id: number): Promise<Candidate | undefined>;
  
  // Voter operations
  createVoter(voter: InsertVoter): Promise<Voter>;
  getVoterByVoterId(voterId: string): Promise<Voter | undefined>;
  updateVoterBiometric(id: number, biometricHash: string): Promise<void>;
  
  // Vote operations
  castVote(vote: InsertVote): Promise<Vote>;
  getVotesByElection(electionId: number): Promise<Vote[]>;
  checkVoterHasVoted(voterId: number, electionId: number): Promise<boolean>;
  
  // Biometric operations
  logBiometricAttempt(log: InsertBiometricLog): Promise<BiometricLog>;
  getBiometricStats(): Promise<any>;
  
  // Audit operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  
  // Blockchain operations
  createBlock(block: InsertBlockchainBlock): Promise<BlockchainBlock>;
  getLatestBlock(): Promise<BlockchainBlock | undefined>;
  verifyVoteHash(voteHash: string): Promise<boolean>;
  
  // Dashboard stats
  getDashboardStats(): Promise<any>;
  getElectionResults(electionId: number): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Election operations
  async createElection(election: InsertElection): Promise<Election> {
    const [newElection] = await db.insert(elections).values(election).returning();
    return newElection;
  }

  async getElections(): Promise<Election[]> {
    return await db.select().from(elections).orderBy(desc(elections.createdAt));
  }

  async getElectionById(id: number): Promise<Election | undefined> {
    const [election] = await db.select().from(elections).where(eq(elections.id, id));
    return election;
  }

  async updateElectionStatus(id: number, status: string): Promise<void> {
    await db.update(elections)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(elections.id, id));
  }

  // Party operations
  async createParty(party: InsertParty): Promise<Party> {
    const [newParty] = await db.insert(parties).values(party).returning();
    return newParty;
  }

  async getParties(): Promise<Party[]> {
    return await db.select().from(parties).orderBy(parties.name);
  }

  async getPartyById(id: number): Promise<Party | undefined> {
    const [party] = await db.select().from(parties).where(eq(parties.id, id));
    return party;
  }

  // Candidate operations
  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const [newCandidate] = await db.insert(candidates).values(candidate).returning();
    return newCandidate;
  }

  async getCandidatesByElection(electionId: number): Promise<Candidate[]> {
    return await db
      .select()
      .from(candidates)
      .where(and(eq(candidates.electionId, electionId), eq(candidates.isActive, true)))
      .orderBy(candidates.lastName);
  }

  async getCandidateById(id: number): Promise<Candidate | undefined> {
    const [candidate] = await db.select().from(candidates).where(eq(candidates.id, id));
    return candidate;
  }

  // Voter operations
  async createVoter(voter: InsertVoter): Promise<Voter> {
    const [newVoter] = await db.insert(voters).values(voter).returning();
    return newVoter;
  }

  async getVoterByVoterId(voterId: string): Promise<Voter | undefined> {
    const [voter] = await db.select().from(voters).where(eq(voters.voterId, voterId));
    return voter;
  }

  async updateVoterBiometric(id: number, biometricHash: string): Promise<void> {
    await db.update(voters)
      .set({ biometricHash, isVerified: true })
      .where(eq(voters.id, id));
  }

  // Vote operations
  async castVote(vote: InsertVote): Promise<Vote> {
    const [newVote] = await db.insert(votes).values(vote).returning();
    return newVote;
  }

  async getVotesByElection(electionId: number): Promise<Vote[]> {
    return await db.select().from(votes).where(eq(votes.electionId, electionId));
  }

  async checkVoterHasVoted(voterId: number, electionId: number): Promise<boolean> {
    const [existingVote] = await db
      .select()
      .from(votes)
      .where(and(eq(votes.voterId, voterId), eq(votes.electionId, electionId)))
      .limit(1);
    return !!existingVote;
  }

  // Biometric operations
  async logBiometricAttempt(log: InsertBiometricLog): Promise<BiometricLog> {
    const [newLog] = await db.insert(biometricLogs).values(log).returning();
    return newLog;
  }

  async getBiometricStats(): Promise<any> {
    const [successCount] = await db
      .select({ count: count() })
      .from(biometricLogs)
      .where(eq(biometricLogs.authenticationStatus, 'success'));

    const [totalCount] = await db
      .select({ count: count() })
      .from(biometricLogs);

    const successRate = totalCount.count > 0 ? (successCount.count / totalCount.count) * 100 : 0;

    return {
      successRate: successRate.toFixed(1),
      totalAttempts: totalCount.count,
      successfulAttempts: successCount.count,
      failedAttempts: totalCount.count - successCount.count,
    };
  }

  // Audit operations
  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [newLog] = await db.insert(auditLogs).values(log).returning();
    return newLog;
  }

  async getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }

  // Blockchain operations
  async createBlock(block: InsertBlockchainBlock): Promise<BlockchainBlock> {
    const [newBlock] = await db.insert(blockchainBlocks).values(block).returning();
    return newBlock;
  }

  async getLatestBlock(): Promise<BlockchainBlock | undefined> {
    const [latestBlock] = await db
      .select()
      .from(blockchainBlocks)
      .orderBy(desc(blockchainBlocks.blockNumber))
      .limit(1);
    return latestBlock;
  }

  async verifyVoteHash(voteHash: string): Promise<boolean> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(eq(votes.voteHash, voteHash))
      .limit(1);
    return !!vote;
  }

  // Dashboard stats
  async getDashboardStats(): Promise<any> {
    const [activeElections] = await db
      .select({ count: count() })
      .from(elections)
      .where(eq(elections.status, 'active'));

    const [totalVoters] = await db
      .select({ count: count() })
      .from(voters);

    const [todayVotes] = await db
      .select({ count: count() })
      .from(votes)
      .where(sql`DATE(created_at) = CURRENT_DATE`);

    return {
      activeElections: activeElections.count,
      totalVoters: totalVoters.count,
      votesCastToday: todayVotes.count,
      systemHealth: "99.8%",
    };
  }

  async getElectionResults(electionId: number): Promise<any> {
    const results = await db
      .select({
        candidateId: votes.candidateId,
        candidate: candidates,
        party: parties,
        voteCount: count(),
      })
      .from(votes)
      .leftJoin(candidates, eq(votes.candidateId, candidates.id))
      .leftJoin(parties, eq(candidates.partyId, parties.id))
      .where(eq(votes.electionId, electionId))
      .groupBy(votes.candidateId, candidates.id, parties.id);

    const [totalVotes] = await db
      .select({ count: count() })
      .from(votes)
      .where(eq(votes.electionId, electionId));

    return {
      results,
      totalVotes: totalVotes.count,
    };
  }
}

export const storage = new DatabaseStorage();
