import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import { nanoid } from 'nanoid';
import cors from 'cors';

const PORT = 3000;
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const EXPIRATION_TIME = 30 * 60 * 1000; // 30 minutes

// Extend Request type for multer
interface MulterRequest extends Request {
  file?: any;
}

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface VideoMetadata {
  id: string;
  originalName: string;
  filename: string;
  size: number;
  uploadedAt: number;
  downloadCount: number;
}

// In-memory store for simplicity (could be a JSON file for persistence)
const metadataStore: Record<string, VideoMetadata> = {};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const id = nanoid(10);
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `${id}${ext}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Helper to get base URL
  const getBaseUrl = (req: Request) => {
    if (process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')) {
      return process.env.APP_URL.replace(/\/$/, '');
    }
    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.get('host');
    return `${protocol}://${host}`;
  };

  // API Routes
  app.post('/api/upload', upload.single('video'), (req: MulterRequest, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No video uploaded' });
    }

    const id = path.parse(req.file.filename).name;
    const metadata: VideoMetadata = {
      id,
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      uploadedAt: Date.now(),
      downloadCount: 0
    };

    metadataStore[id] = metadata;
    
    const baseUrl = getBaseUrl(req);
    res.json({ 
      success: true, 
      id,
      // Pointing to the landing page which will auto-trigger download
      url: `${baseUrl}/v/${id}`,
      // Direct download link
      directUrl: `${baseUrl}/download/${id}`
    });
  });

  // Direct download alias
  app.get('/download/:id', (req, res) => {
    const meta = metadataStore[req.params.id];
    if (!meta) return res.status(404).send('Video not found or expired');
    
    const filePath = path.join(UPLOADS_DIR, meta.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('File missing');
    }

    meta.downloadCount++;
    res.setHeader('Content-Disposition', `attachment; filename="${meta.originalName}"`);
    res.download(filePath, meta.originalName);
  });

  app.get('/api/videos', (req, res) => {
    const list = Object.values(metadataStore).sort((a, b) => b.uploadedAt - a.uploadedAt);
    res.json(list);
  });

  app.get('/api/video/:id', (req, res) => {
    const meta = metadataStore[req.params.id];
    if (!meta) return res.status(404).json({ error: 'Video not found' });
    res.json(meta);
  });

  // Serve shared video download page (handled by React)
  // But we need a direct download endpoint
  app.get('/api/download/:id', (req, res) => {
    const meta = metadataStore[req.params.id];
    if (!meta) return res.status(404).send('Video not found or expired');
    
    const filePath = path.join(UPLOADS_DIR, meta.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('File missing');
    }

    meta.downloadCount++;
    res.download(filePath, meta.originalName);
  });

  // Serve static uploads
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Cleanup task
  setInterval(() => {
    const now = Date.now();
    Object.keys(metadataStore).forEach(id => {
      const meta = metadataStore[id];
      if (now - meta.uploadedAt > EXPIRATION_TIME) {
        const filePath = path.join(UPLOADS_DIR, meta.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        delete metadataStore[id];
        console.log(`[Cleanup] Deleted expired video: ${id}`);
      }
    });
  }, 60 * 1000); // Check every minute

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
