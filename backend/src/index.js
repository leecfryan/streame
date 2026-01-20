import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

async function initDbWithRetry() {
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      console.log("DB ready: users table ensured");
      return;
    } catch (e) {
      console.log(`DB not ready (attempt ${attempt}/10). Retrying...`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  console.error("DB init failed after retries");
}

initDbWithRetry();

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Missing token" });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/health", (_, res) => res.json({ ok: true }));

app.post("/auth/register", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  const password_hash = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      "INSERT INTO users(email, password_hash) VALUES($1, $2) RETURNING id, email",
      [email.toLowerCase(), password_hash],
    );
    return res.status(201).json({ user: result.rows[0] });
  } catch (e) {
    if (String(e).includes("duplicate key")) {
      return res.status(409).json({ message: "Email already exists" });
    }
    return res.status(500).json({ message: "Server error" });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  const result = await pool.query(
    "SELECT id, email, password_hash FROM users WHERE email=$1",
    [email.toLowerCase()],
  );
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "2h",
  });
  res.json({ token });
});

app.get("/me", auth, async (req, res) => {
  res.json({ user: req.user });
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`Backend running on port ${process.env.PORT || 4000}`);
});
