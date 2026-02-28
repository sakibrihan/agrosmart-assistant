import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import cropRoutes from './server/routes/crop.routes.js';
import advisoryRoutes from './server/routes/advisory.routes.js';
import authRoutes from './server/routes/auth.routes.js';
import { initDb } from './server/services/dbService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Database
initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' })); // Increase limit for image uploads

  // API Routes
  app.use('/api/crops', cropRoutes);
  app.use('/api/advisory', advisoryRoutes);
  app.use('/api/auth', authRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving (if needed in future, though this env is mostly dev/preview)
    app.use(express.static(path.join(__dirname, 'dist')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
