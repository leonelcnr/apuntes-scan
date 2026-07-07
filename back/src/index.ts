// src/index.ts
import 'dotenv/config';
import cors from 'cors'; // 1. Importar cors
import express from 'express';
import path from 'path';
import fs from 'fs';
import notesRoutes from './routes/note.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Crear directorio uploads si no existe
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json());

app.use(cors()); // 2. Habilitar CORS para que Next.js pueda consultar la API
app.use(express.json());

// Servir la carpeta de uploads de manera estática
app.use('/uploads', express.static(uploadsDir));

app.use('/api/notes', notesRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Servidor backend escuchando en el puerto ${PORT}`);
});


