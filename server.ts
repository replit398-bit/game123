import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // In-memory / JSON file backed database simulation for Express backend
  const DB_FILE = path.join(__dirname, 'server_db.json');

  function loadDb() {
    try {
      if (fs.existsSync(DB_FILE)) {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      }
    } catch {
      // fallback
    }
    return {
      users: [],
      transactions: [],
      chatSupport: [],
      chatCommunity: [],
      highScores: {},
    };
  }

  function saveDb(data: any) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch {
      // ignore
    }
  }

  let dbData = loadDb();

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'FreePlay Arcade Express API is running' });
  });

  // Get users
  app.get('/api/users', (req, res) => {
    res.json(dbData.users);
  });

  // Register user
  app.post('/api/users/register', (req, res) => {
    const { username, email, passwordHash, avatarIndex, bio } = req.body;
    if (!username || !email) {
      return res.status(400).json({ error: 'Username and email are required' });
    }
    const exists = dbData.users.find(
      (u: any) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      return res.status(400).json({ error: 'Username or email already registered' });
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      username,
      email,
      passwordHash: passwordHash || 'mock_hash',
      avatarIndex: avatarIndex || 0,
      bio: bio || 'Pemain FreePlay Arcade',
      joinedAt: new Date().toISOString().slice(0, 10),
      coins: 500,
    };
    dbData.users.push(newUser);
    saveDb(dbData);
    res.json({ ok: true, profile: { username: newUser.username, email: newUser.email, bio: newUser.bio, avatarIndex: newUser.avatarIndex, joinedAt: newUser.joinedAt } });
  });

  // Login user
  app.post('/api/users/login', (req, res) => {
    const { identifier, passwordHash } = req.body;
    const key = (identifier || '').trim().toLowerCase();
    const user = dbData.users.find(
      (u: any) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
    );
    if (!user) {
      return res.status(404).json({ error: 'Akun tidak ditemukan.' });
    }
    res.json({
      ok: true,
      profile: {
        username: user.username,
        email: user.email,
        bio: user.bio,
        avatarIndex: user.avatarIndex,
        joinedAt: user.joinedAt,
      },
    });
  });

  // Transactions (Deposit & Withdraw)
  app.get('/api/transactions', (req, res) => {
    res.json(dbData.transactions);
  });

  app.post('/api/transactions', (req, res) => {
    const tx = req.body;
    const newTx = {
      id: tx.id || `TX-${Date.now()}`,
      type: tx.type || 'deposit',
      amount: tx.amount || 0,
      method: tx.method || 'QRIS',
      accountNumber: tx.accountNumber || '',
      accountName: tx.accountName || 'Pemain',
      status: tx.status || 'sukses',
      timestamp: 'Baru saja',
    };
    dbData.transactions.unshift(newTx);
    saveDb(dbData);
    res.json({ ok: true, transaction: newTx });
  });

  // Chat Support & Community
  app.get('/api/chat/support', (req, res) => {
    res.json(dbData.chatSupport);
  });

  app.post('/api/chat/support', (req, res) => {
    const msg = req.body;
    dbData.chatSupport.push(msg);
    saveDb(dbData);
    res.json({ ok: true });
  });

  app.get('/api/chat/community', (req, res) => {
    res.json(dbData.chatCommunity);
  });

  app.post('/api/chat/community', (req, res) => {
    const msg = req.body;
    dbData.chatCommunity.push(msg);
    saveDb(dbData);
    res.json({ ok: true });
  });

  // Vite development middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FreePlay Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
