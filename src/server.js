import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { Album } from './models.js';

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

const upload = multer({ dest: 'uploads/' });

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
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
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
