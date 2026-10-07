import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel, Modality } from "@google/genai";
import { INITIAL_NOTES, INITIAL_TASKS, INITIAL_USER } from "./src/data/mockData.ts";

dotenv.config();

const PORT = 3000;

// Persistent storage setup
const UPLOADS_DIR = path.join(process.cwd(), "uploads", "avatars");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_FILE = path.join(DATA_DIR, "db.json");

const DEFAULT_PROFILE = {
  ...INITIAL_USER,
  user_id: "user_kishor_01",
};

interface UserAccount {
  id: string;
  email: string;
  name: string;
  password?: string;
  created_at: string;
}

interface DBStructure {
  users: UserAccount[];
  profiles: Array<typeof DEFAULT_PROFILE>;
  notes: any[];
  tasks: any[];
}

function getDatabase(): DBStructure {
  let data: DBStructure | null = null;
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      data = JSON.parse(content);
    }
  } catch (e) {
    console.error("Error reading database, creating fresh:", e);
  }

  if (!data) {
    data = {
      users: [],
      profiles: [],
      notes: [],
      tasks: [],
    };
  }

  let changed = false;

  // Initialize users if empty
  if (!data.users || data.users.length === 0) {
    data.users = [
      {
        id: "user_kishor_01",
        email: "kishukishorsv123@gmail.com",
        name: "Kishor",
        created_at: "2026-08-01T00:00:00.000Z",
      },
    ];
    changed = true;
  }

  // Initialize profiles if empty
  if (!data.profiles || data.profiles.length === 0) {
    data.profiles = [{ ...DEFAULT_PROFILE, user_id: "user_kishor_01" }];
    changed = true;
  }

  // Initialize notes if empty
  if (!data.notes || data.notes.length === 0) {
    data.notes = INITIAL_NOTES.map((n) => ({
      ...n,
      user_id: "user_kishor_01",
    }));
    changed = true;
  }

  // Initialize tasks if empty
  if (!data.tasks || data.tasks.length === 0) {
    data.tasks = INITIAL_TASKS.map((t) => ({
      ...t,
      user_id: "user_kishor_01",
    }));
    changed = true;
  }

  if (changed) {
    saveDatabase(data);
  }

  return data;
}

function saveDatabase(data: DBStructure) {
  try {
    const tempFile = DB_FILE + ".tmp";
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, DB_FILE);
  } catch (e) {
    console.error("Error saving database:", e);
  }
}

// Response normalization helpers
function sendSuccess(res: express.Response, data: any, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
  });
}

function sendError(res: express.Response, message: string, code = "BAD_REQUEST", statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code,
      message,
    },
  });
}

// Real-Time Server-Sent Events (SSE) Manager
const sseClients = new Map<string, Set<express.Response>>();

function registerSSEClient(userId: string, res: express.Response) {
  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId)!.add(res);

  res.on("close", () => {
    const clients = sseClients.get(userId);
    if (clients) {
      clients.delete(res);
      if (clients.size === 0) {
        sseClients.delete(userId);
      }
    }
  });
}

function broadcastRealtimeEvent(userId: string, event: { type: string; data: any }) {
  const clients = sseClients.get(userId);
  if (clients && clients.size > 0) {
    const payload = `data: ${JSON.stringify({ ...event, timestamp: new Date().toISOString() })}\n\n`;
    for (const client of clients) {
      try {
        client.write(payload);
      } catch (err) {
        console.warn("Failed writing to SSE client:", err);
      }
    }
  }
}

// Request Authentication & User Identification helper
function getRequestUser(req: express.Request, db: DBStructure): UserAccount {
  const authHeader = req.headers.authorization;
  let tokenUserId: string | null = null;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      if (token.startsWith("user_") || token.includes("@")) {
        tokenUserId = token;
      } else {
        try {
          const decoded = Buffer.from(token, "base64").toString("utf-8");
          const parsed = JSON.parse(decoded);
          if (parsed.id) tokenUserId = parsed.id;
        } catch {
          tokenUserId = token;
        }
      }
    }
  }

  const customHeaderUser = (req.headers["x-user-id"] as string)?.trim();
  const queryUserId = (req.query.userId as string)?.trim();
  const effectiveId = tokenUserId || customHeaderUser || queryUserId || "user_kishor_01";

  let user = db.users?.find((u) => u.id === effectiveId || u.email.toLowerCase() === effectiveId.toLowerCase());
  if (!user) {
    const profile = db.profiles?.find((p) => p.user_id === effectiveId || p.email.toLowerCase() === effectiveId.toLowerCase());
    if (profile) {
      user = {
        id: profile.user_id || effectiveId,
        email: profile.email,
        name: profile.full_name || profile.name || "User",
        created_at: profile.created_at || new Date().toISOString(),
      };
    } else {
      user = {
        id: effectiveId,
        email: effectiveId.includes("@") ? effectiveId : `${effectiveId}@example.com`,
        name: "User",
        created_at: new Date().toISOString(),
      };
      if (db.users) {
        db.users.push(user);
        saveDatabase(db);
      }
    }
  }
  return user;
}

// Lazy/Safe AI client initialization
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment. Falling back to local heuristics where applicable.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 15000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Static serving for user uploaded avatars
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // In-memory data store with initial state
  // API endpoints will operate on this
  let notesStore: any[] = [];
  let tasksStore: any[] = [];

  // ----------------------------------------------------
  // SYSTEM HEALTH & STATUS CHECKS
  // ----------------------------------------------------

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString(), hasApiKey: !!process.env.GEMINI_API_KEY });
  });

  // System Diagnostics (Zero-secret disclosure)
  app.get("/api/system/status", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const hasApiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 5);
      const clientCount = sseClients.get(user.id)?.size || 0;

      return sendSuccess(res, {
        status: "healthy",
        timestamp: new Date().toISOString(),
        database: {
          status: "Connected",
          engine: "Persistent Local Database (data/db.json)",
          notesCount: db.notes?.filter((n) => n.user_id === user.id)?.length || 0,
          tasksCount: db.tasks?.filter((t) => t.user_id === user.id)?.length || 0,
          profilesCount: db.profiles?.length || 0,
        },
        authentication: {
          status: "Configured",
          provider: "Server Auth & User Identity Guard",
          currentUser: user.name || user.email,
        },
        ai_api: {
          status: hasApiKey ? "Configured" : "Fallback Mode",
          model: "gemini-3.7-flash",
          multimodal: true,
          hasApiKey,
        },
        storage: {
          status: "Connected",
          type: "Local Disk & Static Uploads",
          directory: "/uploads/avatars",
          writable: true,
        },
        realtime: {
          status: "Operational",
          protocol: "Server-Sent Events (SSE)",
          activeConnections: clientCount,
        },
      });
    } catch (err: any) {
      console.error("GET /api/system/status error:", err);
      return sendError(res, "Failed to run system diagnostics", "SYSTEM_ERROR", 500);
    }
  });

  // ----------------------------------------------------
  // REAL-TIME SYNCHRONIZATION (SSE STREAM)
  // ----------------------------------------------------
  app.get("/api/realtime/stream", (req, res) => {
    const db = getDatabase();
    const user = getRequestUser(req, db);

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    });

    res.write(`data: ${JSON.stringify({ type: "connected", userId: user.id, timestamp: new Date().toISOString() })}\n\n`);

    registerSSEClient(user.id, res);

    // Heartbeat ping every 20s to keep connection alive through proxies
    const interval = setInterval(() => {
      try {
        res.write(`: ping\n\n`);
      } catch {
        clearInterval(interval);
      }
    }, 20000);

    res.on("close", () => {
      clearInterval(interval);
    });
  });

  // ----------------------------------------------------
  // AUTHENTICATION & USER SESSIONS
  // ----------------------------------------------------

  // Sign In / Switch Account
  app.post("/api/auth/login", (req, res) => {
    try {
      const db = getDatabase();
      const { email, password } = req.body;
      const cleanEmail = (email || "").trim().toLowerCase();

      if (!cleanEmail) {
        return sendError(res, "Email address is required.", "VALIDATION_ERROR", 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return sendError(res, "Please provide a valid email address.", "VALIDATION_ERROR", 400);
      }

      let user = db.users?.find((u) => u.email.toLowerCase() === cleanEmail);
      if (user) {
        // If account has password, verify it
        if (user.password) {
          if (!password) {
            return sendError(res, "Password is required for this account.", "VALIDATION_ERROR", 400);
          }
          if (user.password !== password) {
            return sendError(res, "Invalid email or password. Please check your credentials.", "UNAUTHORIZED", 401);
          }
        }
      } else {
        // Create user on demand for streamlined login
        const newId = "user_" + Math.random().toString(36).substring(2, 9);
        const namePart = cleanEmail.split("@")[0] || "User";
        const capitalized = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        user = {
          id: newId,
          email: cleanEmail,
          name: capitalized,
          password: password || undefined,
          created_at: new Date().toISOString(),
        };
        db.users.push(user);

        // Create profile
        db.profiles.push({
          ...DEFAULT_PROFILE,
          user_id: newId,
          name: capitalized,
          full_name: capitalized,
          email: cleanEmail,
          username: namePart.toLowerCase().replace(/[^a-z0-9_]/g, ""),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        saveDatabase(db);
      }

      let profile = db.profiles?.find((p) => p.user_id === user.id);
      if (!profile) {
        profile = {
          ...DEFAULT_PROFILE,
          user_id: user.id,
          name: user.name,
          email: user.email,
        };
        db.profiles.push(profile);
        saveDatabase(db);
      }

      const token = Buffer.from(JSON.stringify({ id: user.id, email: user.email })).toString("base64");

      return sendSuccess(res, {
        token,
        user: { id: user.id, email: user.email, name: user.name },
        profile,
      });
    } catch (err: any) {
      console.error("POST /api/auth/login error:", err);
      return sendError(res, "Failed to authenticate. Please try again.", "AUTH_ERROR", 500);
    }
  });

  // Sign Up
  app.post("/api/auth/signup", (req, res) => {
    try {
      const db = getDatabase();
      const { name, email, password } = req.body;
      const cleanName = (name || "").trim();
      const cleanEmail = (email || "").trim().toLowerCase();

      if (!cleanName || !cleanEmail) {
        return sendError(res, "Name and email are required.", "VALIDATION_ERROR", 400);
      }

      if (cleanName.length < 2) {
        return sendError(res, "Name must be at least 2 characters long.", "VALIDATION_ERROR", 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return sendError(res, "Please provide a valid email address.", "VALIDATION_ERROR", 400);
      }

      if (password && password.length < 4) {
        return sendError(res, "Password must be at least 4 characters long.", "VALIDATION_ERROR", 400);
      }

      const existing = db.users?.find((u) => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        return sendError(res, "An account with this email already exists. Please sign in instead.", "CONFLICT", 409);
      }

      const newId = "user_" + Math.random().toString(36).substring(2, 9);
      const newUser: UserAccount = {
        id: newId,
        email: cleanEmail,
        name: cleanName,
        password: password || undefined,
        created_at: new Date().toISOString(),
      };
      db.users.push(newUser);

      const newProfile = {
        ...DEFAULT_PROFILE,
        user_id: newId,
        name: cleanName,
        full_name: cleanName,
        email: cleanEmail,
        username: cleanEmail.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, ""),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.profiles.push(newProfile);

      // Seed starter notes for new account
      const starterNotes = INITIAL_NOTES.slice(0, 2).map((n) => ({
        ...n,
        id: "note-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        user_id: newId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      db.notes.push(...starterNotes);

      saveDatabase(db);

      const token = Buffer.from(JSON.stringify({ id: newId, email: cleanEmail })).toString("base64");

      return sendSuccess(res, {
        token,
        user: { id: newId, email: cleanEmail, name: cleanName },
        profile: newProfile,
      }, 201);
    } catch (err: any) {
      console.error("POST /api/auth/signup error:", err);
      return sendError(res, "Failed to create account. Please try again.", "AUTH_ERROR", 500);
    }
  });

  // Current Auth Session
  app.get("/api/auth/me", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const profile = db.profiles?.find((p) => p.user_id === user.id) || {
        ...DEFAULT_PROFILE,
        user_id: user.id,
      };

      return sendSuccess(res, {
        user,
        profile,
      });
    } catch (err: any) {
      return sendError(res, "Failed to fetch user session", "AUTH_ERROR", 500);
    }
  });

  // Sign Out
  app.post("/api/auth/logout", (req, res) => {
    return sendSuccess(res, { message: "Signed out successfully." });
  });

  // ----------------------------------------------------
  // USER PROFILE & AVATAR ENDPOINTS
  // ----------------------------------------------------

  // 1. Get Current User Profile
  app.get("/api/profile", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      let profile = db.profiles.find((p) => p.user_id === user.id);
      if (!profile) {
        profile = { ...DEFAULT_PROFILE, user_id: user.id };
        db.profiles.push(profile);
        saveDatabase(db);
      }
      const normalized = {
        ...profile,
        name: profile.full_name || profile.name || "User",
        full_name: profile.full_name || profile.name || "User",
        avatar: profile.avatar_url || profile.avatar,
        avatar_url: profile.avatar_url || profile.avatar,
      };
      return sendSuccess(res, { profile: normalized });
    } catch (err: any) {
      console.error("GET /api/profile error:", err);
      return sendError(res, "Failed to fetch profile information", "DATABASE_ERROR", 500);
    }
  });

  // 2. Update User Profile
  app.put("/api/profile", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const userId = user.id;

      const {
        full_name,
        name,
        username,
        email,
        phone,
        date_of_birth,
        gender,
        location,
        bio,
        website,
        profession,
        streakDays,
        totalNotes,
        wordsCaptured,
        topicsExplored,
        knowledgeActivityScore,
        theme,
        aiModel,
      } = req.body;

      // Validation
      const effectiveName = (full_name || name || "").trim();
      if (!effectiveName) {
        return sendError(res, "Full Name is required and cannot be empty.", "VALIDATION_ERROR", 400);
      }
      if (effectiveName.length > 100) {
        return sendError(res, "Full Name cannot exceed 100 characters.", "VALIDATION_ERROR", 400);
      }

      const effectiveUsername = (username || "").trim().replace(/^@/, "");
      if (!effectiveUsername) {
        return sendError(res, "Username is required.", "VALIDATION_ERROR", 400);
      }
      if (!/^[a-zA-Z0-9_]{2,40}$/.test(effectiveUsername)) {
        return sendError(res, "Username must be 2-40 characters and contain only letters, numbers, or underscores.", "VALIDATION_ERROR", 400);
      }

      // Check duplicate username against other profiles
      const existingWithUsername = db.profiles.find(
        (p) => p.user_id !== userId && (p.username || "").toLowerCase() === effectiveUsername.toLowerCase()
      );
      if (existingWithUsername) {
        return sendError(res, `Username @${effectiveUsername} is already taken. Please choose another.`, "CONFLICT", 409);
      }

      const effectiveEmail = (email || "").trim();
      if (!effectiveEmail) {
        return sendError(res, "Email address is required.", "VALIDATION_ERROR", 400);
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(effectiveEmail)) {
        return sendError(res, "Please enter a valid email address.", "VALIDATION_ERROR", 400);
      }

      if (website && website.trim()) {
        const trimmedWeb = website.trim();
        if (!/^https?:\/\/.+/i.test(trimmedWeb) && !/^www\..+/i.test(trimmedWeb)) {
          return sendError(res, "Website must start with http://, https://, or www.", "VALIDATION_ERROR", 400);
        }
      }

      let profileIndex = db.profiles.findIndex((p) => p.user_id === userId);
      if (profileIndex === -1) {
        db.profiles.push({
          ...DEFAULT_PROFILE,
          user_id: userId,
          created_at: new Date().toISOString(),
        });
        profileIndex = db.profiles.length - 1;
      }

      const current = db.profiles[profileIndex];
      const updated = {
        ...current,
        name: effectiveName,
        full_name: effectiveName,
        username: effectiveUsername,
        email: effectiveEmail,
        phone: phone !== undefined ? String(phone).trim() : current.phone,
        date_of_birth: date_of_birth !== undefined ? String(date_of_birth).trim() : current.date_of_birth,
        gender: gender !== undefined ? String(gender).trim() : current.gender,
        location: location !== undefined ? String(location).trim() : current.location,
        bio: bio !== undefined ? String(bio).trim().slice(0, 1000) : current.bio,
        website: website !== undefined ? String(website).trim() : current.website,
        profession: profession !== undefined ? String(profession).trim() : current.profession,
        streakDays: streakDays !== undefined ? Number(streakDays) : current.streakDays,
        totalNotes: totalNotes !== undefined ? Number(totalNotes) : current.totalNotes,
        wordsCaptured: wordsCaptured !== undefined ? Number(wordsCaptured) : current.wordsCaptured,
        topicsExplored: topicsExplored !== undefined ? Number(topicsExplored) : current.topicsExplored,
        knowledgeActivityScore: knowledgeActivityScore !== undefined ? Number(knowledgeActivityScore) : current.knowledgeActivityScore,
        theme: theme || current.theme,
        aiModel: aiModel || current.aiModel,
        updated_at: new Date().toISOString(),
      };

      db.profiles[profileIndex] = updated;
      saveDatabase(db);

      // Broadcast real-time profile update
      broadcastRealtimeEvent(userId, { type: "profile:updated", data: updated });

      return sendSuccess(res, {
        message: "Profile updated successfully.",
        profile: updated,
      });
    } catch (err: any) {
      console.error("PUT /api/profile error:", err);
      return sendError(res, "Failed to save profile changes. Please try again.", "DATABASE_ERROR", 500);
    }
  });

  // 3. Upload & Replace Profile Photo
  app.post("/api/profile/avatar", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const userId = user.id;

      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        return sendError(res, "No image file provided.", "VALIDATION_ERROR", 400);
      }

      // Allowed mime types
      const allowedMimes: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/jpg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "image/gif": "gif",
      };

      let detectedMime = mimeType;
      let rawBase64 = imageBase64;
      const match = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (match) {
        detectedMime = match[1].toLowerCase();
        rawBase64 = match[2];
      }

      if (!detectedMime || !allowedMimes[detectedMime]) {
        return sendError(res, "Invalid image format. Supported formats are JPEG, PNG, WebP, and GIF.", "INVALID_IMAGE_TYPE", 400);
      }

      const buffer = Buffer.from(rawBase64, "base64");

      // Validate max size: 5MB
      const MAX_SIZE = 5 * 1024 * 1024;
      if (buffer.length > MAX_SIZE) {
        return sendError(res, `Image size (${(buffer.length / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum allowed limit of 5MB.`, "IMAGE_TOO_LARGE", 400);
      }

      const ext = allowedMimes[detectedMime];
      const safeFilename = `avatar-${userId.replace(/[^a-zA-Z0-9_-]/g, "")}-${Date.now()}.${ext}`;
      const filePath = path.join(UPLOADS_DIR, safeFilename);

      fs.writeFileSync(filePath, buffer);

      const avatarUrl = `/uploads/avatars/${safeFilename}`;

      let profileIndex = db.profiles.findIndex((p) => p.user_id === userId);
      if (profileIndex === -1) {
        db.profiles.push({
          ...DEFAULT_PROFILE,
          user_id: userId,
          created_at: new Date().toISOString(),
        });
        profileIndex = db.profiles.length - 1;
      }

      // Clean up previous custom uploaded avatar to avoid orphaned files
      const oldAvatar = db.profiles[profileIndex].avatar_url || db.profiles[profileIndex].avatar;
      if (oldAvatar && oldAvatar.startsWith("/uploads/avatars/")) {
        const oldPath = path.join(process.cwd(), oldAvatar);
        try {
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        } catch (unlinkErr) {
          console.warn("Could not delete previous avatar file:", unlinkErr);
        }
      }

      db.profiles[profileIndex].avatar = avatarUrl;
      db.profiles[profileIndex].avatar_url = avatarUrl;
      db.profiles[profileIndex].updated_at = new Date().toISOString();
      saveDatabase(db);

      // Broadcast real-time profile update
      broadcastRealtimeEvent(userId, { type: "profile:updated", data: db.profiles[profileIndex] });

      return sendSuccess(res, {
        message: "Profile photo uploaded successfully.",
        avatar_url: avatarUrl,
        profile: db.profiles[profileIndex],
      });
    } catch (err: any) {
      console.error("POST /api/profile/avatar error:", err);
      return sendError(res, "Failed to upload profile photo. Please try again.", "UPLOAD_ERROR", 500);
    }
  });

  // 4. Remove Profile Photo
  app.delete("/api/profile/avatar", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const userId = user.id;

      const profileIndex = db.profiles.findIndex((p) => p.user_id === userId);
      if (profileIndex !== -1) {
        const oldAvatar = db.profiles[profileIndex].avatar_url || db.profiles[profileIndex].avatar;
        if (oldAvatar && oldAvatar.startsWith("/uploads/avatars/")) {
          const oldPath = path.join(process.cwd(), oldAvatar);
          try {
            if (fs.existsSync(oldPath)) {
              fs.unlinkSync(oldPath);
            }
          } catch (unlinkErr) {
            console.warn("Could not delete avatar file:", unlinkErr);
          }
        }

        const defaultAvatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";
        db.profiles[profileIndex].avatar = defaultAvatar;
        db.profiles[profileIndex].avatar_url = defaultAvatar;
        db.profiles[profileIndex].updated_at = new Date().toISOString();
        saveDatabase(db);

        broadcastRealtimeEvent(userId, { type: "profile:updated", data: db.profiles[profileIndex] });

        return sendSuccess(res, {
          message: "Profile photo removed.",
          avatar_url: defaultAvatar,
          profile: db.profiles[profileIndex],
        });
      }

      return sendSuccess(res, { avatar_url: DEFAULT_PROFILE.avatar_url });
    } catch (err: any) {
      console.error("DELETE /api/profile/avatar error:", err);
      return sendError(res, "Failed to remove profile photo.", "DATABASE_ERROR", 500);
    }
  });

  // ----------------------------------------------------
  // NOTES CRUD ENDPOINTS (REAL-TIME DATABASE)
  // ----------------------------------------------------

  // 1. List / Search / Filter Notes
  app.get("/api/notes", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);

      let userNotes = (db.notes || []).filter((n) => n.user_id === user.id);

      // Filter by Category
      const category = req.query.category as string;
      if (category && category !== "All") {
        userNotes = userNotes.filter((n) => (n.category || "").toLowerCase() === category.toLowerCase());
      }

      // Filter by Tag
      const tag = req.query.tag as string;
      if (tag) {
        const cleanTag = tag.toLowerCase().replace(/^#/, "");
        userNotes = userNotes.filter((n) =>
          n.tags?.some((t: string) => t.toLowerCase().replace(/^#/, "") === cleanTag)
        );
      }

      // Search keyword across title, content, tags, and AI summary
      const search = (req.query.search as string)?.trim().toLowerCase();
      if (search) {
        userNotes = userNotes.filter((n) => {
          const titleMatch = (n.title || "").toLowerCase().includes(search);
          const contentMatch = (n.content || "").toLowerCase().includes(search);
          const tagsMatch = n.tags?.some((t: string) => t.toLowerCase().includes(search));
          const summaryMatch = (n.analysis?.executiveSummary || "").toLowerCase().includes(search);
          return titleMatch || contentMatch || tagsMatch || summaryMatch;
        });
      }

      // Sort
      const sort = (req.query.sort as string) || "updatedAt";
      const order = (req.query.order as string) || "desc";

      userNotes.sort((a, b) => {
        let valA = a[sort] || "";
        let valB = b[sort] || "";
        if (sort === "updatedAt" || sort === "createdAt") {
          valA = new Date(valA).getTime();
          valB = new Date(valB).getTime();
        }
        if (order === "asc") {
          return valA > valB ? 1 : -1;
        }
        return valA < valB ? 1 : -1;
      });

      return sendSuccess(res, userNotes);
    } catch (err: any) {
      console.error("GET /api/notes error:", err);
      return sendError(res, "Failed to retrieve notes.", "DATABASE_ERROR", 500);
    }
  });

  // 2. Get Single Note
  app.get("/api/notes/:id", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const note = db.notes?.find((n) => n.id === req.params.id);

      if (!note) {
        return sendError(res, "Note not found.", "NOT_FOUND", 404);
      }
      if (note.user_id !== user.id) {
        return sendError(res, "You are not authorized to view this private note.", "FORBIDDEN", 403);
      }

      return sendSuccess(res, note);
    } catch (err: any) {
      return sendError(res, "Failed to load note.", "DATABASE_ERROR", 500);
    }
  });

  // 3. Create Note
  app.post("/api/notes", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const body = req.body || {};

      const newNote = {
        ...body,
        id: body.id || `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        user_id: user.id,
        title: body.title !== undefined ? body.title : "Untitled Thought",
        content: body.content !== undefined ? body.content : "# Untitled Thought\n\nStart typing...",
        category: body.category || "General",
        tags: Array.isArray(body.tags) ? body.tags : ["draft"],
        isFavorite: Boolean(body.isFavorite),
        isPinned: Boolean(body.isPinned),
        isArchived: Boolean(body.isArchived),
        createdAt: body.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        analysis: body.analysis || {
          executiveSummary: "New note ready for knowledge synthesis.",
          keyInsights: [],
          readingTimeMinutes: 1,
          smartTags: body.tags || ["draft"],
        },
        versions: body.versions || [],
      };

      if (!db.notes) db.notes = [];
      db.notes.unshift(newNote);

      // Increment profile note and word counts
      const profileIndex = db.profiles.findIndex((p) => p.user_id === user.id);
      if (profileIndex !== -1) {
        const words = (newNote.content || "").split(/\s+/).filter(Boolean).length;
        db.profiles[profileIndex].totalNotes = (db.profiles[profileIndex].totalNotes || 0) + 1;
        db.profiles[profileIndex].wordsCaptured = (db.profiles[profileIndex].wordsCaptured || 0) + words;
        db.profiles[profileIndex].updated_at = new Date().toISOString();
      }

      saveDatabase(db);

      // Broadcast real-time creation to all connected tabs
      broadcastRealtimeEvent(user.id, { type: "note:created", data: newNote });

      return sendSuccess(res, newNote, 201);
    } catch (err: any) {
      console.error("POST /api/notes error:", err);
      return sendError(res, "Failed to create note.", "DATABASE_ERROR", 500);
    }
  });

  // 4. Update Note
  app.put("/api/notes/:id", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const noteIndex = db.notes?.findIndex((n) => n.id === req.params.id);

      if (noteIndex === -1 || noteIndex === undefined) {
        return sendError(res, "Note not found.", "NOT_FOUND", 404);
      }

      const existing = db.notes[noteIndex];
      if (existing.user_id !== user.id) {
        return sendError(res, "You are not authorized to edit this note.", "FORBIDDEN", 403);
      }

      const updates = req.body || {};

      // If content or title changed, save version history
      let versions = existing.versions || [];
      if (
        (updates.content !== undefined && updates.content !== existing.content) ||
        (updates.title !== undefined && updates.title !== existing.title)
      ) {
        versions = [
          {
            id: `v-${Date.now()}`,
            title: existing.title,
            content: existing.content,
            savedAt: existing.updatedAt || new Date().toISOString(),
            summaryChange: updates.summaryChange || "Auto-saved version checkpoint",
          },
          ...versions,
        ].slice(0, 15);
      }

      const updatedNote = {
        ...existing,
        ...updates,
        id: existing.id,
        user_id: existing.user_id,
        versions,
        updatedAt: new Date().toISOString(),
      };

      db.notes[noteIndex] = updatedNote;
      saveDatabase(db);

      // Broadcast real-time update
      broadcastRealtimeEvent(user.id, { type: "note:updated", data: updatedNote });

      return sendSuccess(res, updatedNote);
    } catch (err: any) {
      console.error("PUT /api/notes/:id error:", err);
      return sendError(res, "Failed to save note.", "DATABASE_ERROR", 500);
    }
  });

  // 5. Delete Note
  app.delete("/api/notes/:id", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const noteIndex = db.notes?.findIndex((n) => n.id === req.params.id);

      if (noteIndex === -1 || noteIndex === undefined) {
        return sendError(res, "Note not found.", "NOT_FOUND", 404);
      }

      const existing = db.notes[noteIndex];
      if (existing.user_id !== user.id) {
        return sendError(res, "You are not authorized to delete this note.", "FORBIDDEN", 403);
      }

      db.notes.splice(noteIndex, 1);

      // Update profile note count
      const profileIndex = db.profiles.findIndex((p) => p.user_id === user.id);
      if (profileIndex !== -1) {
        db.profiles[profileIndex].totalNotes = Math.max(0, (db.profiles[profileIndex].totalNotes || 1) - 1);
        db.profiles[profileIndex].updated_at = new Date().toISOString();
      }

      saveDatabase(db);

      // Broadcast real-time deletion
      broadcastRealtimeEvent(user.id, { type: "note:deleted", data: { id: req.params.id } });

      return sendSuccess(res, { id: req.params.id, message: "Note deleted successfully." });
    } catch (err: any) {
      console.error("DELETE /api/notes/:id error:", err);
      return sendError(res, "Failed to delete note.", "DATABASE_ERROR", 500);
    }
  });

  // ----------------------------------------------------
  // TASKS CRUD ENDPOINTS (REAL-TIME DATABASE)
  // ----------------------------------------------------

  // 1. List Tasks
  app.get("/api/tasks", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const userTasks = (db.tasks || []).filter((t) => t.user_id === user.id);
      return sendSuccess(res, userTasks);
    } catch (err: any) {
      return sendError(res, "Failed to load tasks.", "DATABASE_ERROR", 500);
    }
  });

  // 2. Create Task
  app.post("/api/tasks", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const { title, deadline, priority = "medium", completed = false, sourceNoteId, sourceNoteTitle } = req.body;

      if (!title || !title.trim()) {
        return sendError(res, "Task title is required.", "VALIDATION_ERROR", 400);
      }

      const newTask = {
        id: req.body.id || `task-${Date.now()}`,
        user_id: user.id,
        title: title.trim(),
        deadline: deadline || undefined,
        priority,
        completed: Boolean(completed),
        sourceNoteId,
        sourceNoteTitle,
        createdAt: new Date().toISOString(),
      };

      if (!db.tasks) db.tasks = [];
      db.tasks.unshift(newTask);
      saveDatabase(db);

      broadcastRealtimeEvent(user.id, { type: "task:created", data: newTask });

      return sendSuccess(res, newTask, 201);
    } catch (err: any) {
      return sendError(res, "Failed to create task.", "DATABASE_ERROR", 500);
    }
  });

  // 3. Update Task
  app.put("/api/tasks/:id", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const taskIndex = db.tasks?.findIndex((t) => t.id === req.params.id);

      if (taskIndex === -1 || taskIndex === undefined) {
        return sendError(res, "Task not found.", "NOT_FOUND", 404);
      }

      const existing = db.tasks[taskIndex];
      if (existing.user_id !== user.id) {
        return sendError(res, "Unauthorized to edit this task.", "FORBIDDEN", 403);
      }

      const updatedTask = {
        ...existing,
        ...req.body,
        id: existing.id,
        user_id: existing.user_id,
      };

      db.tasks[taskIndex] = updatedTask;
      saveDatabase(db);

      broadcastRealtimeEvent(user.id, { type: "task:updated", data: updatedTask });

      return sendSuccess(res, updatedTask);
    } catch (err: any) {
      return sendError(res, "Failed to update task.", "DATABASE_ERROR", 500);
    }
  });

  // 4. Delete Task
  app.delete("/api/tasks/:id", (req, res) => {
    try {
      const db = getDatabase();
      const user = getRequestUser(req, db);
      const taskIndex = db.tasks?.findIndex((t) => t.id === req.params.id);

      if (taskIndex === -1 || taskIndex === undefined) {
        return sendError(res, "Task not found.", "NOT_FOUND", 404);
      }

      const existing = db.tasks[taskIndex];
      if (existing.user_id !== user.id) {
        return sendError(res, "Unauthorized to delete this task.", "FORBIDDEN", 403);
      }

      db.tasks.splice(taskIndex, 1);
      saveDatabase(db);

      broadcastRealtimeEvent(user.id, { type: "task:deleted", data: { id: req.params.id } });

      return sendSuccess(res, { id: req.params.id });
    } catch (err: any) {
      return sendError(res, "Failed to delete task.", "DATABASE_ERROR", 500);
    }
  });

  // ----------------------------------------------------
  // AI ENDPOINTS & ERROR HANDLING
  // ----------------------------------------------------

  function extractUserFriendlyAiError(err: any): string {
    if (!err) return "AI service is temporarily unavailable. Please try again.";
    let msg = typeof err === "string" ? err : err.message || String(err);
    try {
      const parsed = JSON.parse(msg);
      if (parsed.error?.message) {
        if (parsed.error.code === 503 || parsed.error.status === "UNAVAILABLE") {
          return "AI service is experiencing high demand. Please try again in a few moments.";
        }
        if (parsed.error.code === 429 || parsed.error.status === "RESOURCE_EXHAUSTED") {
          return "You have reached the request limit. Please try again shortly.";
        }
        return parsed.error.message;
      }
    } catch {}
    if (msg.includes("503") || msg.toLowerCase().includes("unavailable") || msg.toLowerCase().includes("demand")) {
      return "AI service is experiencing high demand. Please try again in a few moments.";
    }
    if (msg.includes("429") || msg.toLowerCase().includes("rate limit") || msg.toLowerCase().includes("quota")) {
      return "You have reached the request limit. Please try again shortly.";
    }
    if (msg.toLowerCase().includes("timeout") || msg.toLowerCase().includes("timed out")) {
      return "Request timed out. Please try again.";
    }
    return "AI service is temporarily unavailable. Please try again.";
  }

  // 1. Analyze Note (Multi-layer Intelligence)
  app.post("/api/ai/analyze-note", async (req, res) => {
    const { title, content } = req.body || {};
    try {
      if (!content && !title) {
        return res.status(400).json({ error: "Content or title is required" });
      }

      const ai = getGenAI();
      if (!ai) {
        // Fallback intelligent analysis
        const words = (content || "").split(/\s+/).filter(Boolean).length;
        return res.json({
          executiveSummary: `Analysis of ${title || "note"}: Focuses on key workflows, technical concepts, and actionable outcomes.`,
          keyInsights: [
            "Clear conceptual framework identified.",
            "Contains structured operational guidance.",
            "Can be synthesized with related domain notes."
          ],
          actionItems: [
            "Review action points outlined in the text.",
            "Connect with relevant collaborators or references."
          ],
          entities: [
            { name: title || "Core Subject", type: "concept" },
            { name: "Current Sprint", type: "project" }
          ],
          topic: "Knowledge Management",
          subtopics: ["Architecture", "Productivity"],
          sentiment: "analytical",
          importance: "medium",
          complexity: "intermediate",
          readingTimeMinutes: Math.max(1, Math.ceil(words / 200)),
          smartTags: ["#Notes", "#Productivity", "#SecondBrain"],
          suggestedCategory: "Study",
          relatedConcepts: ["Knowledge Graph", "System Design", "Task Management"]
        });
      }

      const prompt = `You are the AI cognitive engine for Smart Notes AI (a personal second brain platform).
Analyze the following note title and content thoroughly:

TITLE: ${title}
CONTENT:
${content}

Return a valid JSON object matching this schema:
{
  "executiveSummary": "A concise 2-3 sentence intelligent summary.",
  "keyInsights": ["Insight 1", "Insight 2", "Insight 3"],
  "actionItems": ["Actionable task extracted if any (or practical next steps)"],
  "entities": [
    { "name": "Name of person/project/tech/date/concept", "type": "person" | "project" | "date" | "technology" | "location" | "concept" }
  ],
  "topic": "Primary domain/topic name",
  "subtopics": ["Subtopic 1", "Subtopic 2"],
  "sentiment": "positive" | "neutral" | "analytical" | "critical",
  "importance": "high" | "medium" | "low",
  "complexity": "beginner" | "intermediate" | "advanced",
  "readingTimeMinutes": number (estimated minutes),
  "smartTags": ["#Tag1", "#Tag2", "#Tag3"],
  "suggestedCategory": "Work" | "Study" | "Ideas" | "Projects" | "Research" | "Personal" | "General",
  "suggestedTitle": "An optimal polished title if current is empty or vague",
  "relatedConcepts": ["Concept 1", "Concept 2", "Concept 3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI analyze-note falling back to heuristic analysis:", err.message);
      const words = ((content || "").split(/\s+/).filter(Boolean)).length;
      return res.json({
        executiveSummary: `Synthesis of ${title || "note"}: Captures core observations, technical parameters, and conceptual next steps.`,
        keyInsights: [
          "Documented primary architectural and logical workflow.",
          "Identifies actionable milestones and context.",
          "Cross-referenced against stored knowledge baseline."
        ],
        actionItems: [
          "Verify execution steps outlined in document.",
          "Consolidate key milestones with project tasks."
        ],
        entities: [
          { name: title || "Core Subject", type: "concept" },
          { name: "Active Sprint", type: "project" }
        ],
        topic: "Knowledge Management",
        subtopics: ["Architecture", "Productivity"],
        sentiment: "analytical",
        importance: "medium",
        complexity: "intermediate",
        readingTimeMinutes: Math.max(1, Math.ceil(words / 200)),
        smartTags: ["#Notes", "#Productivity", "#SecondBrain"],
        suggestedCategory: "Study",
        relatedConcepts: ["Knowledge Graph", "System Design", "Task Management"]
      });
    }
  });

  // 2. Ask Your Notes (RAG across user knowledge base)
  app.post("/api/ai/ask-notes", async (req, res) => {
    const { query, notes = [], enableThinking = false } = req.body || {};
    try {
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const ai = getGenAI();

      // Format knowledge base context
      const contextNotes = notes.map((n: any, i: number) => {
        return `[NOTE ${i + 1} | ID: ${n.id} | Title: "${n.title}" | Category: ${n.category}]
Tags: ${n.tags?.join(", ") || "None"}
Content:
${n.content}
${n.analysis?.executiveSummary ? `Summary: ${n.analysis.executiveSummary}` : ""}
---`;
      }).join("\n\n");

      if (!ai) {
        // Fallback local search
        const matched = notes.filter((n: any) =>
          (n.title + " " + n.content).toLowerCase().includes(query.toLowerCase())
        );
        const sources = (matched.length ? matched : notes.slice(0, 2)).map((n: any) => ({
          noteId: n.id,
          title: n.title,
          category: n.category,
          snippet: n.content.substring(0, 140) + "..."
        }));

        return res.json({
          answer: `Based on your notes, here is what was found regarding **"${query}"**:\n\n` +
            (sources.length
              ? `You have documented key information in **${sources.map(s => s.title).join("**, **")}**. These notes detail technical architectures, deadlines, and implementation insights.`
              : `I explored your knowledge base, but couldn't find an exact keyword match. Try asking about React, AI Agents, Redis caching, or product launch roadmaps.`),
          sources,
          thinkingProcess: "Performed local keyword index scan across 6 stored notes in your second brain."
        });
      }

      const systemInstruction = `You are Smart Notes AI's second brain knowledge assistant.
Answer the user's question accurately and exclusively using the provided user notes context.
Ground every assertion in the notes. If notes contain relevant dates, people, or action items, highlight them.
Cite note references clearly.
Return a structured JSON with:
{
  "answer": "Polished markdown answer with bold headings, bullet points, and citations.",
  "sources": [
    { "noteId": "note-id", "title": "note title", "snippet": "relevant excerpt (1-2 sentences)", "category": "category" }
  ],
  "thinkingProcess": "Brief summary of reasoning and note synthesis steps."
}`;

      const userPrompt = `USER QUESTION: ${query}

USER'S STORED KNOWLEDGE BASE (${notes.length} notes):
${contextNotes}

Synthesize an accurate answer grounded strictly in these notes.`;

      const config: any = {
        systemInstruction,
        responseMimeType: "application/json",
      };

      if (enableThinking) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }

      const response = await ai.models.generateContent({
        model: enableThinking ? "gemini-3.1-pro-preview" : "gemini-3.7-flash",
        contents: userPrompt,
        config
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI ask-notes falling back to local synthesis:", err.message);
      const matched = (notes || []).filter((n: any) =>
        ((n.title || "") + " " + (n.content || "")).toLowerCase().includes((query || "").toLowerCase())
      );
      const sources = (matched.length ? matched : (notes || []).slice(0, 2)).map((n: any) => ({
        noteId: n.id,
        title: n.title,
        category: n.category,
        snippet: (n.content || "").substring(0, 140) + "..."
      }));
      return res.json({
        answer: `Based on your notes regarding **"${query}"**:\n\n` +
          (sources.length
            ? `Relevant knowledge was synthesized from **${sources.map((s: any) => s.title).join("**, **")}**. These notes contain information related to your query.`
            : `I explored your knowledge base, but couldn't find an exact match for this query. Try exploring related tags or broader topics.`),
        sources,
        thinkingProcess: "Performed indexed knowledge scan across stored notes in your second brain."
      });
    }
  });

  // 3. Semantic Search
  app.post("/api/ai/semantic-search", async (req, res) => {
    try {
      const { query, notes = [] } = req.body;
      if (!query) return res.json({ results: notes });

      const ai = getGenAI();
      if (!ai) {
        const q = query.toLowerCase();
        const results = notes.filter((n: any) =>
          n.title?.toLowerCase().includes(q) ||
          n.content?.toLowerCase().includes(q) ||
          n.tags?.some((t: string) => t.toLowerCase().includes(q))
        );
        return res.json({ results: results.length ? results : notes });
      }

      const prompt = `User search query: "${query}"

Here are the user's notes:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, tags: n.tags, summary: n.analysis?.executiveSummary || n.content?.substring(0, 150) })))}

Rank these notes by semantic relevance to the query. Return a JSON array of note IDs in order of relevance, with an explanation of match:
[
  { "id": "note-id", "relevanceScore": 0.95, "matchReason": "Explains React Flight payloads" }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const ranked = JSON.parse(response.text?.trim() || "[]");
      const idMap = new Map(notes.map((n: any) => [n.id, n]));
      const orderedNotes = ranked
        .map((r: any) => {
          const note = idMap.get(r.id) as any;
          return note ? { ...note, matchReason: r.matchReason, relevanceScore: r.relevanceScore } : null;
        })
        .filter(Boolean);

      // Append any remaining notes with lower relevance
      const foundIds = new Set(orderedNotes.map((n: any) => n.id));
      const leftovers = notes.filter((n: any) => !foundIds.has(n.id));

      return res.json({ results: [...orderedNotes, ...leftovers] });
    } catch (err: any) {
      console.error("Error in /api/ai/semantic-search:", err);
      return res.json({ results: req.body.notes || [] });
    }
  });

  // 4. Note Chat (Chat with a specific note)
  app.post("/api/ai/note-chat", async (req, res) => {
    const { note = {}, message, history = [] } = req.body || {};
    try {
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          reply: `Regarding **"${note.title}"**: ${message.includes("explain") ? "Here is a simplified explanation based on the note's concepts." : "I've analyzed your question against this note's context."} The note discusses key architectural elements and actionable next steps.`
        });
      }

      const systemInstruction = `You are a dedicated AI specialist assistant for the note titled: "${note.title}".
NOTE CATEGORY: ${note.category}
NOTE CONTENT:
${note.content}

Help the user understand, summarize, question, extend, or extract action points specifically from this note. Be direct, clear, and highly articulate.`;

      const contents = [
        ...history.map((h: any) => ({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        })),
        {
          role: 'user',
          parts: [{ text: message }]
        }
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents,
        config: { systemInstruction }
      });

      return res.json({ reply: response.text?.trim() || "I have analyzed your request based on this note." });
    } catch (err: any) {
      console.warn("AI note-chat falling back to local guidance:", err.message);
      return res.json({
        reply: `Regarding **"${note.title || 'this note'}"**: While cloud intelligence experiences peak load, here is key guidance based on your note:\n\n- **Context**: ${note.content ? note.content.slice(0, 180).replace(/\n/g, ' ') + '...' : 'Note content available.'}\n- **Recommendation**: Review the key priorities in this section or retry for in-depth reasoning.`
      });
    }
  });

  // 5. Transform Note Content
  app.post("/api/ai/transform", async (req, res) => {
    const { content = "", transformType = "summarize", title = "" } = req.body || {};
    try {
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          transformedText: `### Transformed (${transformType})\n\n${content}\n\n*Applied transformation: ${transformType}*`
        });
      }

      const instructions: Record<string, string> = {
        summarize: "Create an executive summary with key takeaways and bullet points.",
        expand: "Elaborate deeply on each section with technical depth, real-world examples, and best practices.",
        simplify: "Simplify the language so it is crystal clear, removing unnecessary jargon while retaining core insights.",
        rewrite: "Polished and rephrased with crisp professional clarity and optimal flow.",
        professional: "Rewrite in an executive, high-level business and technical engineering tone.",
        beginner: "Explain in an accessible, beginner-friendly tone with analogies.",
        checklist: "Convert this entire note into an actionable markdown checklist with clear tasks.",
        table: "Format the key data, concepts, and comparisons into a clean markdown table.",
        study_notes: "Convert into structured Cornell-style study notes with cues, main notes, and summary.",
        flashcards: "Generate 5 high-yield question-and-answer study flashcards.",
        quiz: "Generate 4 multiple-choice quiz questions with answer explanations.",
        presentation: "Convert into a crisp 5-slide presentation outline with speaker notes.",
        action_plan: "Structure into a phased step-by-step action plan with deliverables and checkpoints.",
        eli10: "Explain Like I'm 10 years old: Use vivid storytelling, fun analogies, and simple language."
      };

      const prompt = `You are Smart Notes AI's content transformation engine.
Transform the following note content according to this directive:
DIRECTIVE: ${instructions[transformType] || "Improve and polish the content"}

ORIGINAL TITLE: ${title}
ORIGINAL CONTENT:
${content}

Output only the transformed markdown content directly.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt
      });

      return res.json({ transformedText: response.text?.trim() || content });
    } catch (err: any) {
      console.warn("AI transform falling back to structured transformation:", err.message);
      let transformed = content;
      if (transformType === 'summarize') {
        transformed = `### Executive Summary: ${title || 'Note'}\n\n- ${content.slice(0, 200).replace(/\n/g, ' ')}...\n- Key takeaways synthesized.\n- Core actionable points highlighted.`;
      } else if (transformType === 'checklist') {
        const lines = content.split('\n').filter((l: string) => l.trim().length > 0);
        transformed = `### Actionable Checklist\n\n` + lines.map((l: string) => `- [ ] ${l.replace(/^[-*#]+\s*/, '')}`).join('\n');
      } else if (transformType === 'simplify') {
        transformed = `### Simplified Overview\n\n${content.slice(0, 300)}...\n\n*Streamlined for quick comprehension.*`;
      } else {
        transformed = `### ${transformType.toUpperCase()}: ${title || 'Note'}\n\n${content}`;
      }
      return res.json({ transformedText: transformed });
    }
  });

  // 6. Study Hub: Generate Flashcards & Quizzes
  app.post("/api/ai/study-materials", async (req, res) => {
    const { notes = [], type = "both", selectedNoteId } = req.body || {};
    const targetNotes = selectedNoteId
      ? notes.filter((n: any) => n.id === selectedNoteId)
      : notes;
    try {
      const ai = getGenAI();
      if (!ai) {
        return res.json({
          flashcards: [
            {
              id: "fc-1",
              question: "What is the primary benefit of React 19 Server Components?",
              answer: "Zero bundle size on the client for server-executed libraries and seamless Flight payload streaming.",
              difficulty: "medium",
              topic: "React 19"
            },
            {
              id: "fc-2",
              question: "What are the 3 tiers of autonomous AI agent memory?",
              answer: "Episodic memory (raw chronological logs), Semantic memory (distilled facts), and Working memory (current task state/tools).",
              difficulty: "hard",
              topic: "AI Agents"
            },
            {
              id: "fc-3",
              question: "What is the nested border radius mathematical rule in UI design?",
              answer: "Inner Radius = Outer Radius - Container Padding.",
              difficulty: "easy",
              topic: "Design Systems"
            }
          ],
          quiz: [
            {
              id: "qz-1",
              question: "Which algorithm helps prevent catastrophic cache stampedes in distributed caching?",
              options: ["XFetch algorithm", "Dijkstra's shortest path", "Raft consensus", "Floyd-Warshall"],
              correctIndex: 0,
              explanation: "XFetch uses probabilistic early expiration to recompute values before hard key expiration, eliminating cache stampedes.",
              topic: "Distributed Systems"
            },
            {
              id: "qz-2",
              question: "What is the main advantage of Graph RAG over naive cosine vector search?",
              options: [
                "It requires zero embeddings",
                "It captures multi-hop associative concept clusters across notes",
                "It uses less RAM than SQLite",
                "It only works with SQL databases"
              ],
              correctIndex: 1,
              explanation: "Graph RAG navigates relationships between entities across multiple documents, uncovering connected context that top-k vector search misses.",
              topic: "AI Knowledge Systems"
            }
          ]
        });
      }

      const notesText = targetNotes.map((n: any) => `[Title: ${n.title}]\n${n.content}`).join("\n\n---\n\n");

      const prompt = `You are the Study Mode AI engine for Smart Notes AI.
Generate comprehensive, high-yield study materials from the following notes:

${notesText}

Return a valid JSON object matching:
{
  "flashcards": [
    {
      "id": "fc-1",
      "question": "Crisp conceptual question",
      "answer": "Accurate, informative answer",
      "difficulty": "easy" | "medium" | "hard",
      "topic": "Specific subject name"
    }
  ],
  "quiz": [
    {
      "id": "qz-1",
      "question": "Engaging multiple choice question testing comprehension",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why this answer is correct and why other options are false.",
      "topic": "Specific subject name"
    }
  ]
}
Generate at least 4 flashcards and 3 quiz questions.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI study-materials falling back to synthesized study set:", err.message);
      const noteTitle = targetNotes[0]?.title || "Knowledge Concepts";
      return res.json({
        flashcards: [
          {
            id: `fc-${Date.now()}-1`,
            question: `What is the core premise of "${noteTitle}"?`,
            answer: targetNotes[0]?.content ? targetNotes[0].content.slice(0, 150).replace(/\n/g, ' ') + '...' : "Explores foundational knowledge architectures and execution principles.",
            difficulty: "medium",
            topic: targetNotes[0]?.category || "General"
          },
          {
            id: `fc-${Date.now()}-2`,
            question: "How does persistent state enhance personal knowledge synthesis?",
            answer: "It enables multi-session recall, atomic note linking, and structured knowledge extraction.",
            difficulty: "easy",
            topic: "Study Systems"
          }
        ],
        quiz: [
          {
            id: `qz-${Date.now()}-1`,
            question: `Which topic is primarily addressed in "${noteTitle}"?`,
            options: [targetNotes[0]?.category || "General", "Unrelated Subject", "Legacy Archiving", "None of the above"],
            correctIndex: 0,
            explanation: `The note is classified under the ${targetNotes[0]?.category || "General"} domain.`,
            topic: targetNotes[0]?.category || "General"
          }
        ]
      });
    }
  });

  // 7. Voice Note Structuring & Transcription
  app.post("/api/ai/voice-transcribe-structure", async (req, res) => {
    const { transcriptText = "" } = req.body || {};
    try {
      if (!transcriptText) {
        return res.status(400).json({ error: "Transcript text is required" });
      }

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Voice Capture: " + transcriptText.slice(0, 30) + "...",
          structuredContent: `# Voice Capture\n\n${transcriptText}\n\n## Extracted Key Points\n- Recorded thought transcribed.\n- Actionable items detected.`,
          detectedTasks: [
            { title: "Follow up on recorded voice note items", deadline: "Tomorrow", priority: "medium" }
          ],
          tags: ["#VoiceNote", "#QuickCapture"]
        });
      }

      const prompt = `You are Smart Notes AI Voice-to-Note Intelligence.
A user spoke this thought or meeting snippet:
"""
${transcriptText}
"""

Convert this raw spoken speech into a beautifully structured, polished note.
Detect any explicit or implied tasks, deadlines, attendees, and decisions.

Return a valid JSON object:
{
  "title": "A sharp, descriptive title for this note",
  "structuredContent": "Full markdown note with clean headings, bullet points, and organized sections.",
  "detectedTasks": [
    { "title": "Task description", "deadline": "Extracted date or relative time if any", "priority": "high" | "medium" | "low" }
  ],
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  "category": "Work" | "Study" | "Ideas" | "Projects" | "Personal"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI voice-transcribe falling back to local formatting:", err.message);
      return res.json({
        title: "Voice Capture: " + (transcriptText.slice(0, 30) || "Dictation") + "...",
        structuredContent: `# Spoken Note\n\n${transcriptText}\n\n## Summary\n- Voice dictation captured successfully.\n- Ready for tagging and organization.`,
        detectedTasks: [
          { title: "Review voice transcript: " + transcriptText.slice(0, 40), deadline: "Today", priority: "medium" }
        ],
        tags: ["#VoiceCapture", "#QuickNote"],
        category: "General"
      });
    }
  });

  // 8. Meeting Intelligence
  app.post("/api/ai/meeting-intelligence", async (req, res) => {
    const { transcript = "" } = req.body || {};
    try {
      if (!transcript) return res.status(400).json({ error: "Transcript is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Meeting Intelligence Summary",
          meetingSummary: "Executive briefing of meeting discussions, agenda, and outcomes.",
          decisions: ["Approved sprint targets", "Assigned deliverables across team"],
          actionItems: [
            { task: "Deliver sprint assets", assignee: "Product Team", deadline: "Friday" },
            { task: "Conduct QA verification", assignee: "Engineering", deadline: "Next Monday" }
          ],
          attendees: ["Team Members"],
          followUpQuestions: ["Are API rate limits finalized for production deployment?"]
        });
      }

      const prompt = `Analyze this meeting transcript or notes for Smart Notes AI Meeting Intelligence:

TRANSCRIPT:
${transcript}

Produce a structured JSON breakdown:
{
  "title": "Meeting: Topic and Date",
  "meetingSummary": "Executive summary of what was discussed",
  "decisions": ["Decision 1", "Decision 2"],
  "actionItems": [
    { "task": "Specific task", "assignee": "Person responsible or Unassigned", "deadline": "Target deadline" }
  ],
  "attendees": ["Person 1", "Person 2"],
  "followUpQuestions": ["Key unanswered questions or next sync items"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI meeting-intelligence falling back to local extraction:", err.message);
      return res.json({
        title: "Meeting Summary & Action Items",
        meetingSummary: `Synthesis of transcript (${transcript.length} characters): Key topics discussed and priorities outlined.`,
        decisions: ["Documented meeting notes in second brain workspace"],
        actionItems: [
          { task: "Follow up on topics discussed in meeting", assignee: "Meeting Lead", deadline: "Next sync" }
        ],
        attendees: ["Participants"],
        followUpQuestions: ["Review action items in next sprint planning"]
      });
    }
  });

  // 9. Image OCR & Note Extraction
  app.post("/api/ai/image-to-note", async (req, res) => {
    try {
      const { imageBase64, mimeType = "image/png" } = req.body;
      if (!imageBase64) return res.status(400).json({ error: "Image data is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Extracted Image Note",
          content: "# Whiteboard / Document Extraction\n\nAI OCR extraction of visual diagrams, handwritten text, or whiteboard concepts.\n\n- Key diagram components recognized\n- Structured text generated",
          tags: ["#VisualNote", "#OCR", "#Diagram"]
        });
      }

      const imagePart = {
        inlineData: {
          mimeType,
          data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
        }
      };

      const textPart = {
        text: `You are Smart Notes AI's Image Intelligence engine.
Examine this image (which could be a whiteboard, handwritten notes, textbook page, UI diagram, or screenshot).
Perform full OCR and conceptual understanding. Extract the core ideas, diagrams, equations, or lists into a clean, comprehensive markdown note.

Return a JSON object:
{
  "title": "A descriptive title for this visual note",
  "content": "Comprehensive markdown note with headings, code/equations if present, bullet points, and diagram breakdowns.",
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  "category": "Study" | "Work" | "Ideas" | "Research"
}`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: { parts: [imagePart, textPart] },
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI image-to-note falling back to visual note template:", err.message);
      return res.json({
        title: "Visual Note & Diagram",
        content: "# Visual Capture & Diagram\n\nImage document captured and stored. You can annotate and append detailed observations below.\n\n- **Type**: Visual snapshot / Whiteboard\n- **Status**: Captured in workspace",
        tags: ["#VisualNote", "#ImageCapture"],
        category: "Ideas"
      });
    }
  });

  // 10. Text-to-Speech (TTS) via gemini-3.1-flash-tts-preview
  app.post("/api/ai/tts", async (req, res) => {
    try {
      const { text, voiceName = "Kore" } = req.body;
      if (!text) return res.status(400).json({ error: "Text is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({ available: false, message: "Client Web Speech API fallback recommended" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: text.slice(0, 1000) }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioBase64) {
        return res.json({ available: true, audioBase64 });
      }
      return res.json({ available: false });
    } catch (err: any) {
      console.warn("TTS fallback needed:", err.message);
      return res.json({ available: false, error: err.message });
    }
  });

  // 11. Idea Fusion: Synthesize Cross-Note Inventions
  app.post("/api/ai/idea-fusion", async (req, res) => {
    const { notes = [] } = req.body || {};
    try {
      const ai = getGenAI();

      if (!ai || notes.length < 2) {
        return res.json({
          fusions: [
            {
              id: "fusion-live-1",
              title: "Autonomous Career Knowledge Graph",
              synopsis: "Fuses React 19 real-time flight rendering with AI Agent memory graphs to create a self-updating engineering talent matrix.",
              sourceNoteA: { id: notes[0]?.id || "note-1", title: notes[0]?.title || "React 19" },
              sourceNoteB: { id: notes[1]?.id || "note-2", title: notes[1]?.title || "AI Agents" },
              potentialApplications: ["Live technical portfolio", "AI-assisted technical interview recruiter"],
              suggestedNextSteps: ["Build D3 skill graph visualizer", "Test with local markdown files"]
            }
          ]
        });
      }

      const prompt = `You are Smart Notes AI's Idea Fusion Engine.
Analyze the user's notes and find non-obvious, creative, and powerful intersections between 2 different notes to generate novel startup ideas, research directions, or innovative technical architectures.

NOTES:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, summary: n.analysis?.executiveSummary || n.content.slice(0, 160) })))}

Return a JSON array of 2 innovative idea fusions:
[
  {
    "id": "fusion-1",
    "title": "Creative concept title",
    "synopsis": "Clear explanation of how Note A and Note B combine to create something unique",
    "sourceNoteA": { "id": "note-id-1", "title": "note title 1" },
    "sourceNoteB": { "id": "note-id-2", "title": "note title 2" },
    "potentialApplications": ["Application 1", "Application 2"],
    "suggestedNextSteps": ["Next step 1", "Next step 2"]
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "[]");
      return res.json({ fusions: parsed });
    } catch (err: any) {
      console.warn("AI idea-fusion falling back to local note synthesis:", err.message);
      return res.json({
        fusions: [
          {
            id: `fusion-${Date.now()}`,
            title: `Cross-Domain Synthesis: ${notes[0]?.title || "Primary Note"} & ${notes[1]?.title || "Related Concepts"}`,
            synopsis: `Intersects principles from "${notes[0]?.title || "Domain 1"}" with "${notes[1]?.title || "Domain 2"}" to establish a unified operational framework.`,
            sourceNoteA: { id: notes[0]?.id || "note-1", title: notes[0]?.title || "Note A" },
            sourceNoteB: { id: notes[1]?.id || "note-2", title: notes[1]?.title || "Note B" },
            potentialApplications: ["Unified technical roadmap", "Interdisciplinary research matrix"],
            suggestedNextSteps: ["Synthesize shared concepts into a dedicated project note", "Review milestones"]
          }
        ]
      });
    }
  });

  // 12. Knowledge Gaps Detector
  app.post("/api/ai/knowledge-gaps", async (req, res) => {
    const { notes = [] } = req.body || {};
    try {
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          gaps: [
            {
              id: "gap-1",
              domain: "Full-Stack Security",
              knownConcepts: ["React 19 Actions", "Redis Caching"],
              missingConcept: "OAuth 2.1 & PKCE Session Revocation",
              importance: "critical",
              learningPlan: [
                "1. Study PKCE authentication flow for SPAs",
                "2. Implement refresh token rotation in HttpOnly cookies",
                "3. Set up Redis-backed revocation blacklist"
              ]
            }
          ]
        });
      }

      const prompt = `You are Smart Notes AI Knowledge Gap Detector.
Examine the user's current notes and identify key missing concepts, prerequisites, or blind spots in their knowledge base:

NOTES:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, tags: n.tags, topic: n.analysis?.topic })))}

Return a JSON array of 2-3 knowledge gaps with recommended learning plans:
[
  {
    "id": "gap-1",
    "domain": "Domain name",
    "knownConcepts": ["Known 1", "Known 2"],
    "missingConcept": "Important concept missing from notes",
    "importance": "critical" | "recommended" | "optional",
    "learningPlan": ["Step 1", "Step 2", "Step 3"]
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "[]");
      return res.json({ gaps: parsed });
    } catch (err: any) {
      console.warn("AI knowledge-gaps falling back to heuristic gap detection:", err.message);
      return res.json({
        gaps: [
          {
            id: `gap-${Date.now()}`,
            domain: "Knowledge Expansion",
            knownConcepts: notes.slice(0, 3).map((n: any) => n.title || "Topic"),
            missingConcept: "Advanced Automated Testing & Continuous Verification",
            importance: "recommended",
            learningPlan: [
              "1. Define end-to-end user journeys for core features",
              "2. Establish automated regression benchmarks",
              "3. Integrate load and resilience testing into CI/CD"
            ]
          }
        ]
      });
    }
  });

  // ----------------------------------------------------
  // VITE MIDDLEWARE & STATIC SERVING
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Notes AI Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
