# Album Backend API

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Jalankan MongoDB lokal di komputer Anda (default: mongodb://localhost:27017/albumdb)
3. Jalankan server:
   ```bash
   npm run dev
   ```

## .env
```
MONGODB_URI=mongodb://localhost:27017/albumdb
PORT=5000
```

## Endpoints

- `GET    /albums`         : Ambil semua album
- `GET    /albums/:id`     : Ambil detail album
- `POST   /albums`         : Buat album baru
- `PUT    /albums/:id`     : Update album
- `DELETE /albums/:id`     : Hapus album
- `POST   /upload`         : Upload file media (form-data, field: file)
- `GET    /uploads/:file`  : Akses file media yang sudah diupload

### Album JSON Structure
```json
{
  "id": "string",
  "title": "string",
  "publisherName": "string",
  "publishDate": "string",
  "coverImage": "string",
  "media": [
    { "id": "string", "type": "image"|"video", "url": "string", "filename": "string" }
  ],
  "albums": [ ...nested album... ],
  "isLocked": true,
  "passwordHash": "string"
}
```
