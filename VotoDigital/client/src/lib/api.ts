import { apiRequest } from "./queryClient";

const TOKEN_KEY = "auth_token";

export const api = {
  // Auth
  auth: {
    async login(username: string, password: string) {
      const response = await apiRequest("POST", "/api/auth/login", { username, password });
      if (response.token) {
        localStorage.setItem(TOKEN_KEY, response.token);
      }
      return response;
    },

    async logout() {
      try {
        await apiRequest("POST", "/api/auth/logout", {});
      } finally {
        localStorage.removeItem(TOKEN_KEY);
      }
    },

    async getMe() {
      return apiRequest("GET", "/api/auth/me", {});
    },

    getToken() {
      return localStorage.getItem(TOKEN_KEY);
    },

    clearToken() {
      localStorage.removeItem(TOKEN_KEY);
    },
  },

  // Users
  users: {
    async getAll() {
      return apiRequest("GET", "/api/users", {});
    },

    async create(data: any) {
      return apiRequest("POST", "/api/users", data);
    },

    async updateStatus(id: string, isActive: boolean) {
      return apiRequest("PATCH", `/api/users/${id}/status`, { isActive });
    },
  },

  // Sessions
  sessions: {
    async getAll(status?: string) {
      const params = status ? `?status=${status}` : "";
      return apiRequest("GET", `/api/sessions${params}`, {});
    },

    async getById(id: string) {
      return apiRequest("GET", `/api/sessions/${id}`, {});
    },

    async create(data: any) {
      return apiRequest("POST", "/api/sessions", data);
    },

    async updateStatus(id: string, status: string) {
      return apiRequest("PATCH", `/api/sessions/${id}/status`, { status });
    },
  },

  // Proposals
  proposals: {
    async getById(id: string) {
      return apiRequest("GET", `/api/proposals/${id}`, {});
    },

    async getBySession(sessionId: string) {
      return apiRequest("GET", `/api/sessions/${sessionId}/proposals`, {});
    },

    async create(data: any) {
      return apiRequest("POST", "/api/proposals", data);
    },

    async updateStatus(id: string, status: string) {
      return apiRequest("PATCH", `/api/proposals/${id}/status`, { status });
    },

    async getActive(sessionId: string) {
      return apiRequest("GET", `/api/sessions/${sessionId}/active-proposal`, {});
    },
  },

  // Votes
  votes: {
    async getByProposal(proposalId: string) {
      return apiRequest("GET", `/api/proposals/${proposalId}/votes`, {});
    },

    async create(proposalId: string, choice: "sim" | "nao" | "abstencao") {
      return apiRequest("POST", "/api/votes", { proposalId, choice });
    },
  },

  // Presence
  presence: {
    async getBySession(sessionId: string) {
      return apiRequest("GET", `/api/sessions/${sessionId}/presence`, {});
    },

    async checkIn(sessionId: string) {
      return apiRequest("POST", "/api/presence/check-in", { sessionId });
    },

    async checkOut(id: string) {
      return apiRequest("POST", `/api/presence/${id}/check-out`, {});
    },
  },

  // Audit Logs
  auditLogs: {
    async getAll(limit?: number) {
      const params = limit ? `?limit=${limit}` : "";
      return apiRequest("GET", `/api/audit-logs${params}`, {});
    },
  },
};
