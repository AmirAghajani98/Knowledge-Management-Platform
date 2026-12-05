import fs from "node:fs/promises";
import path from "node:path";
import type {
  KActivity,
  KDocument,
  KMonthlyMetric,
  KNotification,
  KOrgSettings,
  KSpace,
  KUser,
} from "@/types/knowledge";
import {
  initialActivities,
  initialDocuments,
  initialNotifications,
  initialOrgSettings,
  initialSpaces,
  initialUsers,
  monthlyMetrics,
} from "@/data/mock-data";

export interface StoredUser extends KUser {
  passwordHash?: string;
  passwordSalt?: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface JsonDatabaseSchema {
  version: number;
  seededAt: string;
  users: StoredUser[];
  sessions: StoredSession[];
  spaces: KSpace[];
  documents: KDocument[];
  activities: KActivity[];
  notifications: KNotification[];
  orgSettings: KOrgSettings;
  monthlyMetrics: KMonthlyMetric[];
}

// Strictly confined, constant server-only path (never derived from user input)
const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_FILE_PATH = path.resolve(DATA_DIR, "db.json");

// Verify path confinement defensively
if (!DB_FILE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error("Invalid database file path configuration");
}

function buildSeedDatabase(): JsonDatabaseSchema {
  return {
    version: 1,
    seededAt: new Date().toISOString(),
    users: structuredClone(initialUsers),
    sessions: [],
    spaces: structuredClone(initialSpaces),
    documents: structuredClone(initialDocuments),
    activities: structuredClone(initialActivities),
    notifications: structuredClone(initialNotifications),
    orgSettings: structuredClone(initialOrgSettings),
    monthlyMetrics: structuredClone(monthlyMetrics),
  };
}

// In-process serialized write queue to prevent concurrent read-modify-write races
let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  try {
    await fs.access(DB_FILE_PATH);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const seed = buildSeedDatabase();
    await atomicWriteJson(seed);
  }
}

async function atomicWriteJson(data: JsonDatabaseSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = path.resolve(
    DATA_DIR,
    `db.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`
  );
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error("Temporary database path escaped data directory");
  }
  const serialized = JSON.stringify(data, null, 2);
  await fs.writeFile(tmpPath, serialized, "utf8");
  await fs.rename(tmpPath, DB_FILE_PATH);
}

export async function readDb(): Promise<JsonDatabaseSchema> {
  await ensureDbFile();
  try {
    const raw = await fs.readFile(DB_FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<JsonDatabaseSchema>;
    const seed = buildSeedDatabase();
    return {
      version: parsed.version ?? seed.version,
      seededAt: parsed.seededAt ?? seed.seededAt,
      users: Array.isArray(parsed.users) ? parsed.users : seed.users,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      spaces: Array.isArray(parsed.spaces) ? parsed.spaces : seed.spaces,
      documents: Array.isArray(parsed.documents)
        ? parsed.documents
        : seed.documents,
      activities: Array.isArray(parsed.activities)
        ? parsed.activities
        : seed.activities,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : seed.notifications,
      orgSettings: parsed.orgSettings ?? seed.orgSettings,
      monthlyMetrics: Array.isArray(parsed.monthlyMetrics)
        ? parsed.monthlyMetrics
        : seed.monthlyMetrics,
    };
  } catch {
    const seed = buildSeedDatabase();
    await atomicWriteJson(seed);
    return seed;
  }
}

export async function mutateDb<T>(
  updater: (db: JsonDatabaseSchema) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const task = writeQueue.then(async () => {
    const db = await readDb();
    result = await updater(db);
    await atomicWriteJson(db);
    return result;
  });
  // Keep queue alive even if a single mutation rejects
  writeQueue = task.catch(() => undefined);
  return task;
}

export async function resetDbPreservingAuth(
  currentSessionTokenHash?: string
): Promise<JsonDatabaseSchema> {
  return mutateDb((db) => {
    const fresh = buildSeedDatabase();
    // Preserve password hashes of matching initial users so active user isn't locked out unexpectedly
    const prevHashByEmail = new Map(
      db.users
        .filter((u) => u.passwordHash && u.passwordSalt)
        .map((u) => [
          u.email.toLowerCase(),
          { passwordHash: u.passwordHash!, passwordSalt: u.passwordSalt! },
        ])
    );
    fresh.users = fresh.users.map((u) => {
      const creds = prevHashByEmail.get(u.email.toLowerCase());
      return creds ? { ...u, ...creds } : u;
    });
    if (currentSessionTokenHash) {
      const existingSession = db.sessions.find(
        (s) => s.tokenHash === currentSessionTokenHash
      );
      if (
        existingSession &&
        fresh.users.some((u) => u.id === existingSession.userId)
      ) {
        fresh.sessions = [existingSession];
      }
    }
    Object.assign(db, fresh);
    return db;
  });
}

export function sanitizeUser(user: StoredUser): KUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...publicUser } = user;
  void _ph;
  void _ps;
  return publicUser;
}

export function sanitizeDocument(doc: KDocument): KDocument {
  return {
    ...doc,
    author: sanitizeUser(doc.author as StoredUser),
    versions: doc.versions.map((v) => ({
      ...v,
      author: sanitizeUser(v.author as StoredUser),
    })),
    comments: doc.comments.map((c) => ({
      ...c,
      author: sanitizeUser(c.author as StoredUser),
    })),
  };
}
