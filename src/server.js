import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { Album } from './models.js';
import { GridFsStorage } from 'multer-gridfs-storage';
import crypto from 'crypto';
import path from 'path';

dotenv.config();

const app = express();

// Allow Private Network Access (fixes CORS for public-to-local requests)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  next();
});

app.use(cors({
  origin: 'http://jass-production.me',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));

// Create storage engine
const storage = new GridFsStorage({
  url: process.env.MONGODB_URI,
  file: (req, file) => {
    return new Promise((resolve, reject) => {
      crypto.randomBytes(16, (err, buf) => {
        if (err) {
          return reject(err);
        }
        const filename = buf.toString('hex') + path.extname(file.originalname);
        const fileInfo = {
          filename: filename,
          bucketName: 'uploads'
        };
        resolve(fileInfo);
      });
    });
  }
});

const upload = multer({ storage });

let gfs;



mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    // Init stream
    gfs = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'uploads'
    });
  })
  .catch(err => console.error('MongoDB connection error:', err));

// CRUD Album
app.get('/albums', async (req, res) => {
  const albums = await Album.find();
  res.json(albums);
});

app.get('/albums/:id', async (req, res) => {
  const album = await Album.findOne({ id: req.params.id });
  if (!album) return res.status(404).json({ error: 'Not found' });
  res.json(album);
});

app.post('/albums', async (req, res) => {
  try {
    const album = new Album(req.body);
    await album.save();
    res.status(201).json(album);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/albums/:id', async (req, res) => {
  try {
    const album = await Album.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    if (!album) return res.status(404).json({ error: 'Not found' });
    res.json(album);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/albums/:id', async (req, res) => {
  const album = await Album.findOneAndDelete({ id: req.params.id });
  if (!album) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
});

// File upload endpoint (for media)
app.post('/upload', upload.single('file'), (req, res) => {
  // req.file is now the file info from GridFS
  // We return a URL that points to our new file serving route
  // Note: We use the full URL if possible, or a relative path that the frontend can use.
  // Since the frontend is likely on a different domain/port, we should return a full URL or ensure the frontend knows the base URL.
  // For now, we return a relative path that matches the previous structure but points to the new route.
  res.json({ url: `${process.env.BACKEND_URL || 'http://localhost:5000'}/file/${req.file.filename}` });
});

// Serve uploaded files from GridFS
app.get('/file/:filename', async (req, res) => {
  try {
    if (!gfs) {
      return res.status(500).json({ err: 'Database not initialized' });
    }
    const files = await gfs.find({ filename: req.params.filename }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ err: 'No file exists' });
    }
    
    // Check if image or video
    const file = files[0];
    if (file.contentType === 'image/jpeg' || file.contentType === 'image/png') {
      res.set('Content-Type', file.contentType);
    } else {
      // For videos, we might want to support range requests (streaming)
      // GridFSBucket supports this automatically if we pipe it correctly?
      // Basic piping works for now.
      res.set('Content-Type', file.contentType || 'application/octet-stream');
    }

    const readstream = gfs.openDownloadStreamByName(req.params.filename);
    readstream.pipe(res);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

