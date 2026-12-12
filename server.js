import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, getDbStatus } from './config/db.js';
import { ensureSeededDatabase } from './seed/seedData.js';
import { runExpiryScan } from './services/expiryScanner.js';
import medicinesRouter from './routes/medicines.js';
import alertsRouter from './routes/alerts.js';
import aiRouter from './routes/ai.js';
import settingsRouter from './routes/settings.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'medlocate-pharmacy-api',
    db: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/medicines', medicinesRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/settings', settingsRouter);

// Serve built React frontend if available (single-server production mode)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistPath = path.resolve(__dirname, '..', 'client', 'dist');
if (fs.existsSync(path.join(clientDistPath, 'index.html'))) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

async function startServer() {
  try {
    await connectDatabase();
    await ensureSeededDatabase();
    const initialScan = await runExpiryScan();
    console.log(
      `🔔 Expiry Scanner ready: ${initialScan.expiredCount} expired, ${initialScan.criticalCount} critical, ${initialScan.warningCount} warning.`
    );

    // Periodic automatic expiry scan every 60 seconds
    setInterval(async () => {
      try {
        await runExpiryScan();
      } catch (err) {
        console.error('Background expiry scan error:', err.message);
      }
    }, 60_000);

    app.listen(PORT, () => {
      console.log(`🚀 MedLocate Pharmacy API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
