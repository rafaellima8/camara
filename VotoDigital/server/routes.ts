import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketServer, WebSocket } from "ws";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import {
  insertUserSchema,
  insertSessionSchema,
  insertProposalSchema,
  insertVoteSchema,
  insertPresenceSchema,
  loginSchema,
} from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "your-secret-key-change-in-production";

interface AuthRequest extends Request {
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

// Middleware to verify JWT token
const authenticateToken = (req: AuthRequest, res: Response, next: Function) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token não fornecido" });
  }

  try {
    const user = jwt.verify(token, JWT_SECRET) as any;
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Token inválido" });
  }
};

// Middleware to check admin role
const requireAdmin = (req: AuthRequest, res: Response, next: Function) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Acesso negado: apenas administradores" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  // Broadcast function for real-time updates
  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    ws.on("message", (message) => {
      console.log("Received:", message.toString());
    });

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
    });
  });

  // ============================================
  // Authentication Routes
  // ============================================

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Usuário ou senha inválidos" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Usuário ou senha inválidos" });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "Usuário inativo" });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      await storage.createAuditLog({
        userId: user.id,
        action: "login",
        entityType: "user",
        entityId: user.id,
        details: "Login realizado com sucesso",
        ipAddress: req.ip,
      });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao fazer login" });
    }
  });

  app.post("/api/auth/logout", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "logout",
        entityType: "user",
        entityId: req.user!.id,
        details: "Logout realizado",
        ipAddress: req.ip,
      });

      res.json({ message: "Logout realizado com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao fazer logout" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "Usuário não encontrado" });
      }

      res.json({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuário" });
    }
  });

  // ============================================
  // User Management Routes (Admin only)
  // ============================================

  app.get("/api/users", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const users = await storage.getAllVereadores();
      res.json(users.map((u) => ({ ...u, password: undefined })));
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuários" });
    }
  });

  app.post("/api/users", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(data.password, 10);

      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "create_user",
        entityType: "user",
        entityId: user.id,
        details: `Usuário ${user.username} criado`,
        ipAddress: req.ip,
      });

      res.status(201).json({ ...user, password: undefined });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar usuário" });
    }
  });

  app.patch("/api/users/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      await storage.updateUserStatus(id, isActive);

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "update_user_status",
        entityType: "user",
        entityId: id,
        details: `Status alterado para ${isActive ? "ativo" : "inativo"}`,
        ipAddress: req.ip,
      });

      res.json({ message: "Status atualizado com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar status" });
    }
  });

  // ============================================
  // Session Routes
  // ============================================

  app.get("/api/sessions", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.query;
      
      const sessions = status
        ? await storage.getSessionsByStatus(status as string)
        : await storage.getAllSessions();

      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar sessões" });
    }
  });

  app.get("/api/sessions/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const session = await storage.getSessionWithDetails(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Sessão não encontrada" });
      }

      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar sessão" });
    }
  });

  app.post("/api/sessions", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertSessionSchema.parse(req.body);

      const session = await storage.createSession({
        ...data,
        createdById: req.user!.id,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "create_session",
        entityType: "session",
        entityId: session.id,
        details: `Sessão "${session.title}" criada`,
        ipAddress: req.ip,
      });

      broadcast({ type: "session_created", session });

      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar sessão" });
    }
  });

  app.patch("/api/sessions/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await storage.updateSessionStatus(id, status, new Date());

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "update_session_status",
        entityType: "session",
        entityId: id,
        details: `Status alterado para ${status}`,
        ipAddress: req.ip,
      });

      const session = await storage.getSession(id);
      broadcast({ type: "session_status_updated", session });

      res.json({ message: "Status da sessão atualizado" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar status da sessão" });
    }
  });

  // ============================================
  // Proposal Routes
  // ============================================

  app.get("/api/proposals/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const proposal = await storage.getProposalWithVotes(req.params.id);
      if (!proposal) {
        return res.status(404).json({ message: "Proposta não encontrada" });
      }

      res.json(proposal);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar proposta" });
    }
  });

  app.get("/api/sessions/:sessionId/proposals", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const proposals = await storage.getProposalsBySession(req.params.sessionId);
      res.json(proposals);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar propostas" });
    }
  });

  app.post("/api/proposals", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertProposalSchema.parse(req.body);

      const proposal = await storage.createProposal(data);

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "create_proposal",
        entityType: "proposal",
        entityId: proposal.id,
        details: `Proposta "${proposal.title}" criada`,
        ipAddress: req.ip,
      });

      broadcast({ type: "proposal_created", proposal });

      res.status(201).json(proposal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar proposta" });
    }
  });

  app.patch("/api/proposals/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await storage.updateProposalStatus(id, status, new Date());

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "update_proposal_status",
        entityType: "proposal",
        entityId: id,
        details: `Status alterado para ${status}`,
        ipAddress: req.ip,
      });

      const proposal = await storage.getProposal(id);
      broadcast({ type: "proposal_status_updated", proposal });

      res.json({ message: "Status da proposta atualizado" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar status da proposta" });
    }
  });

  app.get("/api/sessions/:sessionId/active-proposal", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const proposal = await storage.getActiveProposal(req.params.sessionId);
      if (!proposal) {
        return res.status(404).json({ message: "Nenhuma proposta em votação" });
      }

      res.json(proposal);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar proposta ativa" });
    }
  });

  // ============================================
  // Voting Routes
  // ============================================

  app.get("/api/proposals/:proposalId/votes", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const votes = await storage.getVotesByProposal(req.params.proposalId);
      const voteCount = await storage.getVoteCount(req.params.proposalId);

      res.json({
        votes: req.user?.role === "admin" ? votes : [],
        count: voteCount,
        total: votes.length,
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar votos" });
    }
  });

  app.post("/api/votes", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertVoteSchema.parse(req.body);

      // Check if user already voted
      const existingVote = await storage.getVote(data.proposalId, req.user!.id);
      if (existingVote) {
        return res.status(400).json({ message: "Você já votou nesta proposta" });
      }

      // Check if proposal is in voting status
      const proposal = await storage.getProposal(data.proposalId);
      if (!proposal || proposal.status !== "em_votacao") {
        return res.status(400).json({ message: "Proposta não está em votação" });
      }

      const vote = await storage.createVote({
        ...data,
        userId: req.user!.id,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "vote",
        entityType: "vote",
        entityId: vote.id,
        details: proposal.voteType === "secreta" ? "Voto registrado (secreto)" : `Voto: ${vote.choice}`,
        ipAddress: req.ip,
      });

      const voteCount = await storage.getVoteCount(data.proposalId);

      broadcast({
        type: "vote_registered",
        proposalId: data.proposalId,
        count: voteCount,
      });

      res.status(201).json({ message: "Voto registrado com sucesso" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao registrar voto" });
    }
  });

  // ============================================
  // Presence Routes
  // ============================================

  app.get("/api/sessions/:sessionId/presence", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const presenceRecords = await storage.getPresenceBySession(req.params.sessionId);
      const quorum = await storage.getQuorum(req.params.sessionId);

      res.json({
        records: presenceRecords,
        quorum,
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar presenças" });
    }
  });

  app.post("/api/presence/check-in", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertPresenceSchema.parse(req.body);

      // Check if already checked in
      const existing = await storage.getPresenceRecord(data.sessionId, req.user!.id);
      if (existing && !existing.checkedOutAt) {
        return res.status(400).json({ message: "Você já está registrado nesta sessão" });
      }

      const presence = await storage.checkIn({
        ...data,
        userId: req.user!.id,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "check_in",
        entityType: "presence",
        entityId: presence.id,
        details: "Presença registrada",
        ipAddress: req.ip,
      });

      const quorum = await storage.getQuorum(data.sessionId);

      broadcast({
        type: "presence_updated",
        sessionId: data.sessionId,
        quorum,
      });

      res.status(201).json(presence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao registrar presença" });
    }
  });

  app.post("/api/presence/:id/check-out", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      await storage.checkOut(id);

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "check_out",
        entityType: "presence",
        entityId: id,
        details: "Saída registrada",
        ipAddress: req.ip,
      });

      res.json({ message: "Saída registrada com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao registrar saída" });
    }
  });

  // ============================================
  // Audit Logs Routes
  // ============================================

  app.get("/api/audit-logs", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getAuditLogs(limit);

      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar logs de auditoria" });
    }
  });

  return httpServer;
}
