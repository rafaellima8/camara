import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Enums
export const userRoleEnum = pgEnum("user_role", ["admin", "vereador"]);
export const sessionStatusEnum = pgEnum("session_status", ["agendada", "em_andamento", "encerrada"]);
export const voteTypeEnum = pgEnum("vote_type", ["nominal", "secreta"]);
export const voteChoiceEnum = pgEnum("vote_choice", ["sim", "nao", "abstencao"]);
export const proposalStatusEnum = pgEnum("proposal_status", ["pendente", "em_votacao", "aprovada", "rejeitada"]);

// Users table (vereadores and administrators)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: userRoleEnum("role").notNull().default("vereador"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Sessions table (legislative sessions)
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  status: sessionStatusEnum("status").notNull().default("agendada"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdById: varchar("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Proposals table (items to be voted on)
export const proposals = pgTable("proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  voteType: voteTypeEnum("vote_type").notNull().default("nominal"),
  status: proposalStatusEnum("status").notNull().default("pendente"),
  orderIndex: integer("order_index").notNull(),
  votingStartedAt: timestamp("voting_started_at"),
  votingEndedAt: timestamp("voting_ended_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Votes table (individual votes from vereadores)
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id").notNull().references(() => proposals.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  choice: voteChoiceEnum("choice").notNull(),
  votedAt: timestamp("voted_at").notNull().defaultNow(),
});

// Presence table (attendance tracking)
export const presence = pgTable("presence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  checkedInAt: timestamp("checked_in_at").notNull().defaultNow(),
  checkedOutAt: timestamp("checked_out_at"),
});

// Audit logs table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  details: text("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessionsCreated: many(sessions),
  votes: many(votes),
  presenceRecords: many(presence),
  auditLogs: many(auditLogs),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [sessions.createdById],
    references: [users.id],
  }),
  proposals: many(proposals),
  presenceRecords: many(presence),
}));

export const proposalsRelations = relations(proposals, ({ one, many }) => ({
  session: one(sessions, {
    fields: [proposals.sessionId],
    references: [sessions.id],
  }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  proposal: one(proposals, {
    fields: [votes.proposalId],
    references: [proposals.id],
  }),
  user: one(users, {
    fields: [votes.userId],
    references: [users.id],
  }),
}));

export const presenceRelations = relations(presence, ({ one }) => ({
  session: one(sessions, {
    fields: [presence.sessionId],
    references: [sessions.id],
  }),
  user: one(users, {
    fields: [presence.userId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  endedAt: true,
});

export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  createdAt: true,
  votingStartedAt: true,
  votingEndedAt: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  votedAt: true,
});

export const insertPresenceSchema = createInsertSchema(presence).omit({
  id: true,
  checkedInAt: true,
  checkedOutAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Usuário é obrigatório"),
  password: z.string().min(1, "Senha é obrigatória"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposals.$inferSelect;

export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

export type InsertPresence = z.infer<typeof insertPresenceSchema>;
export type Presence = typeof presence.$inferSelect;

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export type LoginCredentials = z.infer<typeof loginSchema>;

// Extended types with relations for frontend
export type SessionWithDetails = Session & {
  createdBy: User;
  proposals: Proposal[];
  presenceRecords: Presence[];
};

export type ProposalWithVotes = Proposal & {
  votes: Vote[];
  session: Session;
};

export type VoteResult = {
  sim: number;
  nao: number;
  abstencao: number;
  total: number;
};
