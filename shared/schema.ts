import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  serial,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("admin"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Election types enum
export const electionTypeEnum = pgEnum("election_type", [
  "presidential",
  "gubernatorial", 
  "national_assembly",
  "state_assembly",
  "local_government"
]);

// Election status enum
export const electionStatusEnum = pgEnum("election_status", [
  "draft",
  "scheduled", 
  "active",
  "completed",
  "cancelled"
]);

// Elections table
export const elections = pgTable("elections", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: electionTypeEnum("type").notNull(),
  description: text("description"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: electionStatusEnum("status").default("draft"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Political parties table
export const parties = pgTable("parties", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  abbreviation: varchar("abbreviation", { length: 10 }).notNull().unique(),
  color: varchar("color", { length: 7 }), // hex color
  logoUrl: varchar("logo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Candidates table
export const candidates = pgTable("candidates", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  middleName: varchar("middle_name", { length: 100 }),
  partyId: integer("party_id").references(() => parties.id),
  electionId: integer("election_id").references(() => elections.id),
  position: varchar("position", { length: 100 }).notNull(),
  bioUrl: varchar("bio_url"),
  photoUrl: varchar("photo_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Voters table (for biometric data)
export const voters = pgTable("voters", {
  id: serial("id").primaryKey(),
  voterId: varchar("voter_id", { length: 50 }).notNull().unique(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  biometricHash: varchar("biometric_hash"), // encrypted face encoding
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Votes table
export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  electionId: integer("election_id").references(() => elections.id),
  candidateId: integer("candidate_id").references(() => candidates.id),
  voterId: integer("voter_id").references(() => voters.id),
  voteHash: varchar("vote_hash").notNull(), // SHA-256 hash
  blockchainTxId: varchar("blockchain_tx_id"), // simulated blockchain transaction ID
  ipAddress: varchar("ip_address"),
  isOffline: boolean("is_offline").default(false),
  syncedAt: timestamp("synced_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Biometric authentication logs
export const biometricLogs = pgTable("biometric_logs", {
  id: serial("id").primaryKey(),
  voterId: integer("voter_id").references(() => voters.id),
  authenticationStatus: varchar("authentication_status").notNull(), // success, failed, pending
  confidenceScore: varchar("confidence_score"), // percentage
  duration: integer("duration"), // milliseconds
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  location: varchar("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Audit logs
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type").notNull(), // vote_cast, login, election_created, etc.
  description: text("description").notNull(),
  userId: varchar("user_id").references(() => users.id),
  metadata: jsonb("metadata"), // additional event data
  severity: varchar("severity").default("info"), // info, warning, error, critical
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Blockchain blocks (simulated)
export const blockchainBlocks = pgTable("blockchain_blocks", {
  id: serial("id").primaryKey(),
  blockNumber: integer("block_number").notNull().unique(),
  blockHash: varchar("block_hash").notNull().unique(),
  previousHash: varchar("previous_hash"),
  merkleRoot: varchar("merkle_root"),
  timestamp: timestamp("timestamp").defaultNow(),
  voteCount: integer("vote_count").default(0),
  isVerified: boolean("is_verified").default(true),
});

// Relations
export const electionsRelations = relations(elections, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [elections.createdBy],
    references: [users.id],
  }),
  candidates: many(candidates),
  votes: many(votes),
}));

export const partiesRelations = relations(parties, ({ many }) => ({
  candidates: many(candidates),
}));

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  party: one(parties, {
    fields: [candidates.partyId],
    references: [parties.id],
  }),
  election: one(elections, {
    fields: [candidates.electionId],
    references: [elections.id],
  }),
  votes: many(votes),
}));

export const votersRelations = relations(voters, ({ many }) => ({
  votes: many(votes),
  biometricLogs: many(biometricLogs),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  election: one(elections, {
    fields: [votes.electionId],
    references: [elections.id],
  }),
  candidate: one(candidates, {
    fields: [votes.candidateId],
    references: [candidates.id],
  }),
  voter: one(voters, {
    fields: [votes.voterId],
    references: [voters.id],
  }),
}));

export const biometricLogsRelations = relations(biometricLogs, ({ one }) => ({
  voter: one(voters, {
    fields: [biometricLogs.voterId],
    references: [voters.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertElectionSchema = createInsertSchema(elections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPartySchema = createInsertSchema(parties).omit({
  id: true,
  createdAt: true,
});

export const insertCandidateSchema = createInsertSchema(candidates).omit({
  id: true,
  createdAt: true,
});

export const insertVoterSchema = createInsertSchema(voters).omit({
  id: true,
  createdAt: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertBiometricLogSchema = createInsertSchema(biometricLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export const insertBlockchainBlockSchema = createInsertSchema(blockchainBlocks).omit({
  id: true,
  timestamp: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertElection = z.infer<typeof insertElectionSchema>;
export type Election = typeof elections.$inferSelect;

export type InsertParty = z.infer<typeof insertPartySchema>;
export type Party = typeof parties.$inferSelect;

export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Candidate = typeof candidates.$inferSelect;

export type InsertVoter = z.infer<typeof insertVoterSchema>;
export type Voter = typeof voters.$inferSelect;

export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

export type InsertBiometricLog = z.infer<typeof insertBiometricLogSchema>;
export type BiometricLog = typeof biometricLogs.$inferSelect;

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export type InsertBlockchainBlock = z.infer<typeof insertBlockchainBlockSchema>;
export type BlockchainBlock = typeof blockchainBlocks.$inferSelect;
