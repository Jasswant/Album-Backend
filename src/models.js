import mongoose from 'mongoose';

const MediaItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['image', 'video'], required: true },
  url: { type: String, required: true },
  filename: { type: String, required: true },
});

const AlbumSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  publisherName: { type: String, required: true },
  publishDate: { type: String, required: true },
  coverImage: { type: String, required: false },
  media: { type: [MediaItemSchema], default: [] },
  albums: { type: [this], default: [] }, 
  isLocked: { type: Boolean, default: false },
  passwordHash: { type: String },
});

export const Album = mongoose.model('Album', AlbumSchema);
export const MediaItem = mongoose.model('MediaItem', MediaItemSchema);
