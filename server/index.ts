import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import stacksRouter from './routes/stacks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => res.sendStatus(200));

// API routes
app.use('/api/stacks', stacksRouter);

// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  const distDir = path.join(__dirname, '..', 'dist');
  app.use(express.static(distDir));
  app.get('/{*path}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Stackman server running on http://localhost:${PORT}`);
});
