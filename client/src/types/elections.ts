export interface ElectionStats {
  activeElections: number;
  totalVoters: number;
  votesCastToday: number;
  systemHealth: string;
}

export interface BiometricStats {
  successRate: string;
  totalAttempts: number;
  successfulAttempts: number;
  failedAttempts: number;
}

export interface Election {
  id: number;
  name: string;
  type: 'presidential' | 'gubernatorial' | 'national_assembly' | 'state_assembly' | 'local_government';
  description?: string;
  startDate: string;
  endDate: string;
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Party {
  id: number;
  name: string;
  abbreviation: string;
  color?: string;
  logoUrl?: string;
  createdAt: string;
}

export interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  middleName?: string;
  partyId: number;
  electionId: number;
  position: string;
  bioUrl?: string;
  photoUrl?: string;
  isActive: boolean;
  createdAt: string;
  party?: Party;
  election?: Election;
}

export interface Voter {
  id: number;
  voterId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  biometricHash?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Vote {
  id: number;
  electionId: number;
  candidateId: number;
  voterId: number;
  voteHash: string;
  blockchainTxId?: string;
  ipAddress?: string;
  isOffline: boolean;
  syncedAt?: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  eventType: string;
  description: string;
  userId?: string;
  metadata?: any;
  severity: 'info' | 'warning' | 'error' | 'critical';
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface BiometricLog {
  id: number;
  voterId?: number;
  authenticationStatus: 'success' | 'failed' | 'pending';
  confidenceScore?: string;
  duration?: number;
  ipAddress?: string;
  userAgent?: string;
  location?: string;
  createdAt: string;
}

export interface ElectionResult {
  candidateId: number;
  candidate: Candidate;
  party: Party;
  voteCount: number;
}

export interface VoteReceipt {
  electionId: number;
  electionName: string;
  timestamp: string;
  hash: string;
  blockchainTxId: string;
}
