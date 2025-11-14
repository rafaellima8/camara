import {
  users,
  sessions,
  proposals,
  votes,
  presence,
  auditLogs,
  type User,
  type InsertUser,
  type Session,
  type InsertSession,
  type Proposal,
  type InsertProposal,
  type Vote,
  type InsertVote,
  type Presence,
  type InsertPresence,
  type AuditLog,
  type InsertAuditLog,
  type SessionWithDetails,
  type ProposalWithVotes,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllVereadores(): Promise<User[]>;
  updateUserStatus(id: string, isActive: boolean): Promise<void>;

  // Sessions
  getSession(id: string): Promise<Session | undefined>;
  getSessionWithDetails(id: string): Promise<SessionWithDetails | undefined>;
  getAllSessions(): Promise<Session[]>;
  getSessionsByStatus(status: string): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  updateSessionStatus(id: string, status: string, timestamp?: Date): Promise<void>;

  // Proposals
  getProposal(id: string): Promise<Proposal | undefined>;
  getProposalWithVotes(id: string): Promise<ProposalWithVotes | undefined>;
  getProposalsBySession(sessionId: string): Promise<Proposal[]>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  updateProposalStatus(id: string, status: string, timestamp?: Date): Promise<void>;
  getActiveProposal(sessionId: string): Promise<Proposal | undefined>;

  // Votes
  getVote(proposalId: string, userId: string): Promise<Vote | undefined>;
  getVotesByProposal(proposalId: string): Promise<Vote[]>;
  createVote(vote: InsertVote): Promise<Vote>;
  getVoteCount(proposalId: string): Promise<{ sim: number; nao: number; abstencao: number }>;

  // Presence
  getPresenceBySession(sessionId: string): Promise<Presence[]>;
  getPresenceRecord(sessionId: string, userId: string): Promise<Presence | undefined>;
  checkIn(presence: InsertPresence): Promise<Presence>;
  checkOut(id: string): Promise<void>;
  getQuorum(sessionId: string): Promise<{ present: number; total: number }>;

  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllVereadores(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isActive, true));
  }

  async updateUserStatus(id: string, isActive: boolean): Promise<void> {
    await db.update(users).set({ isActive }).where(eq(users.id, id));
  }

  // Sessions
  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async getSessionWithDetails(id: string): Promise<SessionWithDetails | undefined> {
    const session = await this.getSession(id);
    if (!session) return undefined;

    const creator = await this.getUser(session.createdById);
    const sessionProposals = await this.getProposalsBySession(id);
    const presenceRecords = await this.getPresenceBySession(id);

    return {
      ...session,
      createdBy: creator!,
      proposals: sessionProposals,
      presenceRecords,
    };
  }

  async getAllSessions(): Promise<Session[]> {
    return await db.select().from(sessions).orderBy(desc(sessions.scheduledAt));
  }

  async getSessionsByStatus(status: string): Promise<Session[]> {
    return await db.select().from(sessions).where(eq(sessions.status, status as any));
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions).values(insertSession).returning();
    return session;
  }

  async updateSessionStatus(id: string, status: string, timestamp?: Date): Promise<void> {
    const updates: any = { status };
    if (status === "em_andamento") updates.startedAt = timestamp || new Date();
    if (status === "encerrada") updates.endedAt = timestamp || new Date();
    
    await db.update(sessions).set(updates).where(eq(sessions.id, id));
  }

  // Proposals
  async getProposal(id: string): Promise<Proposal | undefined> {
    const [proposal] = await db.select().from(proposals).where(eq(proposals.id, id));
    return proposal || undefined;
  }

  async getProposalWithVotes(id: string): Promise<ProposalWithVotes | undefined> {
    const proposal = await this.getProposal(id);
    if (!proposal) return undefined;

    const proposalVotes = await this.getVotesByProposal(id);
    const session = await this.getSession(proposal.sessionId);

    return {
      ...proposal,
      votes: proposalVotes,
      session: session!,
    };
  }

  async getProposalsBySession(sessionId: string): Promise<Proposal[]> {
    return await db
      .select()
      .from(proposals)
      .where(eq(proposals.sessionId, sessionId))
      .orderBy(proposals.orderIndex);
  }

  async createProposal(insertProposal: InsertProposal): Promise<Proposal> {
    const [proposal] = await db.insert(proposals).values(insertProposal).returning();
    return proposal;
  }

  async updateProposalStatus(id: string, status: string, timestamp?: Date): Promise<void> {
    const updates: any = { status };
    if (status === "em_votacao") updates.votingStartedAt = timestamp || new Date();
    if (status === "aprovada" || status === "rejeitada") updates.votingEndedAt = timestamp || new Date();
    
    await db.update(proposals).set(updates).where(eq(proposals.id, id));
  }

  async getActiveProposal(sessionId: string): Promise<Proposal | undefined> {
    const [proposal] = await db
      .select()
      .from(proposals)
      .where(
        and(
          eq(proposals.sessionId, sessionId),
          eq(proposals.status, "em_votacao" as any)
        )
      );
    return proposal || undefined;
  }

  // Votes
  async getVote(proposalId: string, userId: string): Promise<Vote | undefined> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(and(eq(votes.proposalId, proposalId), eq(votes.userId, userId)));
    return vote || undefined;
  }

  async getVotesByProposal(proposalId: string): Promise<Vote[]> {
    return await db.select().from(votes).where(eq(votes.proposalId, proposalId));
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    const [vote] = await db.insert(votes).values(insertVote).returning();
    return vote;
  }

  async getVoteCount(proposalId: string): Promise<{ sim: number; nao: number; abstencao: number }> {
    const proposalVotes = await this.getVotesByProposal(proposalId);
    
    return {
      sim: proposalVotes.filter((v) => v.choice === "sim").length,
      nao: proposalVotes.filter((v) => v.choice === "nao").length,
      abstencao: proposalVotes.filter((v) => v.choice === "abstencao").length,
    };
  }

  // Presence
  async getPresenceBySession(sessionId: string): Promise<Presence[]> {
    return await db.select().from(presence).where(eq(presence.sessionId, sessionId));
  }

  async getPresenceRecord(sessionId: string, userId: string): Promise<Presence | undefined> {
    const [record] = await db
      .select()
      .from(presence)
      .where(and(eq(presence.sessionId, sessionId), eq(presence.userId, userId)));
    return record || undefined;
  }

  async checkIn(insertPresence: InsertPresence): Promise<Presence> {
    const [record] = await db.insert(presence).values(insertPresence).returning();
    return record;
  }

  async checkOut(id: string): Promise<void> {
    await db.update(presence).set({ checkedOutAt: new Date() }).where(eq(presence.id, id));
  }

  async getQuorum(sessionId: string): Promise<{ present: number; total: number }> {
    const presenceRecords = await this.getPresenceBySession(sessionId);
    const allUsers = await db.select().from(users).where(eq(users.role, "vereador" as any));
    
    return {
      present: presenceRecords.filter((p) => !p.checkedOutAt).length,
      total: allUsers.length,
    };
  }

  // Audit Logs
  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(insertLog).returning();
    return log;
  }

  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
