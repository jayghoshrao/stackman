import express from 'express';
import cors from 'cors';
import path from 'path';
import stacksRouter from './routes/stacks.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use((_req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://github.com https://avatars.githubusercontent.com",
      "connect-src 'self'",
      "font-src 'self'",
      "frame-ancestors 'none'",
    ].join('; ')
  );
  next();
});

// Health check
app.get('/health', (_req, res) => res.sendStatus(200));

// API routes
app.use('/api/stacks', stacksRouter);

// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(process.cwd(), 'dist');
  app.use(express.static(distDir));
  app.get('/{*path}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Stackman server running on http://localhost:${PORT}`);
});
