import Database from "better-sqlite3";
import bcrypt from "bcrypt";
import path from "path";
import fs from "fs";
import type { UserRow, AnimeListItem, DiscussionRow } from "@/types";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "animeverse.db");
let db: Database.Database | null = null;

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  mal_id TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS anime_list (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  mal_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  image TEXT,
  status TEXT DEFAULT 'watching',
  episodes_watched INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  is_favorite INTEGER DEFAULT 0,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, mal_id)
);

CREATE TABLE IF NOT EXISTS discussions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author TEXT NOT NULL,
  avatar TEXT DEFAULT '🎌',
  category TEXT NOT NULL,
  replies INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  votes INTEGER DEFAULT 0,
  is_pinned INTEGER DEFAULT 0,
  user_id TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`;

export function getDatabase(): Database.Database {
  if (db) return db;

  // Ensure data directory exists
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  db = new Database(dbPath);
  
  // Enable foreign keys
  db.pragma("foreign_keys = ON");
  
  // Run schema
  db.exec(schema);

  // Migrations
  const userColumns = db.pragma("table_info(users)") as Array<{ name: string }>;
  if (!userColumns.find((c) => c.name === "mal_id")) {
    db.exec("ALTER TABLE users ADD COLUMN mal_id TEXT");
  }

  const listColumns = db.pragma("table_info(anime_list)") as Array<{ name: string }>;
  if (!listColumns.find((c) => c.name === "is_favorite")) {
    db.exec("ALTER TABLE anime_list ADD COLUMN is_favorite INTEGER DEFAULT 0");
  }

  return db;
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

export async function createUser(
  email: string,
  username: string,
  password: string,
  role: "user" | "admin" = "user",
  malId?: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  const database = getDatabase();

  // Check if user exists
  const check = database.prepare(
    `SELECT id FROM users WHERE email = ? OR username = ?`
  ).get(email, username);

  if (check) {
    return { success: false, error: "Email or username already exists" };
  }

  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Hash password with bcrypt
  const hashedPassword = await bcrypt.hash(password, 10);
  
  database.prepare(
    `INSERT INTO users (id, email, username, password, role, mal_id) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, email, username, hashedPassword, role, malId || null);

  return { success: true, userId };
}

export async function verifyUser(
  email: string,
  password: string
): Promise<{ success: boolean; user?: { userId: string; email: string; username: string; role: "user" | "admin"; malId?: string | null }; error?: string }> {
  const database = getDatabase();

  const row = database.prepare(
    `SELECT id, email, username, password, role, mal_id FROM users WHERE email = ?`
  ).get(email) as UserRow | undefined;

  if (!row) {
    return { success: false, error: "Invalid credentials" };
  }

  const passwordMatch = await bcrypt.compare(password, row.password);

  if (!passwordMatch) {
    return { success: false, error: "Invalid credentials" };
  }

  return {
    success: true,
    user: {
      userId: row.id,
      email: row.email,
      username: row.username,
      role: row.role,
      malId: row.mal_id || null,
    },
  };
}

export function findUserByMalId(malId: string) {
  const database = getDatabase();
  const row = database.prepare(
    `SELECT id, email, username, role, mal_id FROM users WHERE mal_id = ?`
  ).get(malId) as { id: string; email: string; username: string; role: "user" | "admin"; mal_id: string } | undefined;

  if (!row) return null;
  return {
    userId: row.id,
    email: row.email,
    username: row.username,
    role: row.role,
    malId: row.mal_id,
  };
}

export function updateUserMalId(userId: string, malId: string) {
  const database = getDatabase();
  database.prepare(
    `UPDATE users SET mal_id = ? WHERE id = ?`
  ).run(malId, userId);
}

export function getAnimeInList(userId: string, malId: number) {
  const database = getDatabase();
  const row = database.prepare(
    `SELECT status, episodes_watched, score, is_favorite FROM anime_list WHERE user_id = ? AND mal_id = ?`
  ).get(userId, malId) as { status: string; episodes_watched: number; score: number; is_favorite: number } | undefined;
  return row || null;
}

export async function getUserList(userId: string) {
  const database = getDatabase();

  const rows = database.prepare(
    `SELECT mal_id, title, image, status, episodes_watched, score, is_favorite, updated_at 
     FROM anime_list WHERE user_id = ? ORDER BY is_favorite DESC, updated_at DESC`
  ).all(userId) as AnimeListItem[];

  return rows.map((row) => ({
    mal_id: row.mal_id,
    title: row.title,
    image: row.image,
    status: row.status,
    episodes_watched: row.episodes_watched,
    score: row.score,
    is_favorite: row.is_favorite,
    updated_at: row.updated_at,
  }));
}

export async function getUserListPublic(username: string) {
  const database = getDatabase();

  const user = database.prepare(
    `SELECT id, username FROM users WHERE username = ?`
  ).get(username) as { id: string; username: string } | undefined;

  if (!user) return null;

  const rows = database.prepare(
    `SELECT mal_id, title, image, status, episodes_watched, score, is_favorite, updated_at 
     FROM anime_list WHERE user_id = ? ORDER BY is_favorite DESC, updated_at DESC`
  ).all(user.id) as AnimeListItem[];

  return {
    user: { id: user.id, username: user.username },
    list: rows.map((row) => ({
      mal_id: row.mal_id,
      title: row.title,
      image: row.image,
      status: row.status,
      episodes_watched: row.episodes_watched,
      score: row.score,
      is_favorite: row.is_favorite,
      updated_at: row.updated_at,
    })),
  };
}

export function toggleFavorite(userId: string, malId: number): boolean {
  const database = getDatabase();

  const row = database.prepare(
    `SELECT is_favorite FROM anime_list WHERE user_id = ? AND mal_id = ?`
  ).get(userId, malId) as { is_favorite: number } | undefined;

  if (!row) return false;

  const newValue = row.is_favorite ? 0 : 1;
  database.prepare(
    `UPDATE anime_list SET is_favorite = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND mal_id = ?`
  ).run(newValue, userId, malId);

  return true;
}

export async function addToUserList(
  userId: string,
  malId: number,
  title: string,
  image: string,
  status: string,
  episodesWatched: number,
  score: number
) {
  const database = getDatabase();

  // Upsert
  database.prepare(
    `INSERT OR REPLACE INTO anime_list (user_id, mal_id, title, image, status, episodes_watched, score, is_favorite, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT is_favorite FROM anime_list WHERE user_id = ? AND mal_id = ?), 0), CURRENT_TIMESTAMP)`
  ).run(userId, malId, title, image, status, episodesWatched, score, userId, malId);
}

export async function getDiscussions() {
  const database = getDatabase();

  const rows = database.prepare(
    `SELECT id, title, content, author, avatar, category, replies, views, votes, is_pinned, user_id, created_at 
     FROM discussions ORDER BY is_pinned DESC, created_at DESC`
  ).all() as DiscussionRow[];

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    author: row.author,
    avatar: row.avatar,
    category: row.category,
    replies: row.replies,
    views: row.views,
    votes: row.votes,
    isPinned: row.is_pinned === 1,
    userId: row.user_id,
    hoursAgo: Math.floor((Date.now() - new Date(row.created_at).getTime()) / 3600000),
  }));
}

export async function createDiscussion(
  title: string,
  content: string,
  author: string,
  category: string,
  userId: string
) {
  const database = getDatabase();

  const result = database.prepare(
    `INSERT INTO discussions (title, content, author, category, user_id) VALUES (?, ?, ?, ?, ?)`
  ).run(title, content, author, category, userId);

  return result.lastInsertRowid as number;
}

export async function pinDiscussion(discussionId: number, isPinned: boolean) {
  const database = getDatabase();

  database.prepare(
    `UPDATE discussions SET is_pinned = ? WHERE id = ?`
  ).run(isPinned ? 1 : 0, discussionId);
}

export async function deleteDiscussion(discussionId: number) {
  const database = getDatabase();

  database.prepare(
    `DELETE FROM discussions WHERE id = ?`
  ).run(discussionId);
}

export async function voteOnDiscussion(discussionId: number, direction: 'up' | 'down') {
  const database = getDatabase();
  const amount = direction === 'up' ? 1 : -1;
  
  database.prepare(
    `UPDATE discussions SET votes = votes + ? WHERE id = ?`
  ).run(amount, discussionId);
}

export async function removeFromUserList(userId: string, malId: number) {
  const database = getDatabase();
  database.prepare(
    `DELETE FROM anime_list WHERE user_id = ? AND mal_id = ?`
  ).run(userId, malId);
}

export function getSimilarUsers(userId: string) {
  const database = getDatabase();

  const userMalIds = database.prepare(
    `SELECT mal_id FROM anime_list WHERE user_id = ?`
  ).all(userId) as { mal_id: number }[];

  if (userMalIds.length === 0) return [];

  const ids = userMalIds.map((r) => r.mal_id);
  const placeholders = ids.map(() => "?").join(",");

  const rows = database.prepare(
    `SELECT a.user_id, u.username, COUNT(*) as overlap
     FROM anime_list a
     JOIN users u ON u.id = a.user_id
     WHERE a.mal_id IN (${placeholders}) AND a.user_id != ?
     GROUP BY a.user_id
     ORDER BY overlap DESC
     LIMIT 6`
  ).all(...ids, userId) as { user_id: string; username: string; overlap: number }[];

  return rows.map((row) => ({
    userId: row.user_id,
    username: row.username,
    overlap: row.overlap,
  }));
}

export async function getAnimeCount(userId: string): Promise<number> {
  const database = getDatabase();
  const row = database.prepare(
    `SELECT COUNT(*) as count FROM anime_list WHERE user_id = ?`
  ).get(userId) as { count: number };
  return row.count;
}

export function getAllUsers() {
  const database = getDatabase();

  const rows = database.prepare(
    `SELECT id, email, username, role, mal_id, created_at FROM users ORDER BY created_at DESC`
  ).all() as Array<{ id: string; email: string; username: string; role: string; mal_id: string | null; created_at: string }>;

  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    username: row.username,
    role: row.role as "user" | "admin",
    malId: row.mal_id || null,
    createdAt: row.created_at,
  }));
}

export function updateUserRole(userId: string, role: "user" | "admin") {
  const database = getDatabase();

  database.prepare(
    `UPDATE users SET role = ? WHERE id = ?`
  ).run(role, userId);
}

export function deleteUser(userId: string) {
  const database = getDatabase();

  database.prepare(`DELETE FROM anime_list WHERE user_id = ?`).run(userId);
  database.prepare(`DELETE FROM discussions WHERE user_id = ?`).run(userId);
  database.prepare(`DELETE FROM users WHERE id = ?`).run(userId);
}

export function getAdminStats() {
  const database = getDatabase();

  const userCount = (database.prepare(`SELECT COUNT(*) as count FROM users`).get() as { count: number }).count;
  const discussionCount = (database.prepare(`SELECT COUNT(*) as count FROM discussions`).get() as { count: number }).count;
  const animeListCount = (database.prepare(`SELECT COUNT(*) as count FROM anime_list`).get() as { count: number }).count;
  const adminCount = (database.prepare(`SELECT COUNT(*) as count FROM users WHERE role = 'admin'`).get() as { count: number }).count;

  return {
    totalUsers: userCount,
    totalDiscussions: discussionCount,
    totalAnimeListed: animeListCount,
    totalAdmins: adminCount,
  };
}