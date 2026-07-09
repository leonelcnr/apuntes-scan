// src/routes/notes.routes.ts
import { Router } from 'express';
import { upload } from '../middlewares/uploads.js';
import { type Request, type Response } from 'express';
import { analizarImagen } from '../services/ia.services.js';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import fs from 'fs';
import path from 'path';

const router: Router = Router();
// 1. Crear el pool de conexiones a Postgres usando el driver 'pg'
const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
});
// 2. Crear el adaptador de Prisma para PostgreSQL
const adapter = new PrismaPg(pool);
// 3. Inicializar PrismaClient pasándole el adaptador
const prisma = new PrismaClient({ adapter });


// El middleware 'upload.single("image")' intercepta la petición,
// busca el archivo llamado "image" y lo mete en req.file
router.post('/scan', upload.single('image'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se subió ninguna imagen' });
        }

      const formato: 'canvas' | 'markdown' = req.body.formato === 'markdown' ? 'markdown' : 'canvas';

      const resultado = await analizarImagen(
        req.file.buffer,
        req.file.mimetype, formato);


      //Aca deberian ir mas usuarios
        let user = await prisma.user.findFirst();
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: 'demo@apuntes.com',
                    passwordHash: 'hash-falso-123'
                }
            });
            console.log('Usuario demo creado:', user.id);
        }

        // 3. Guardar el apunte en PostgreSQL
        const newNote = await prisma.note.create({
            data: {
                title: 'Apunte Escaneado', // Por ahora genérico
                canvasContent: resultado,
                format: formato,
                userId: user.id
            }
        });

        res.json({
            status: 'success',
            formato,
            canvas: formato === 'canvas' ? resultado : undefined,
            markdown: formato === 'markdown' ? resultado : undefined,
            data: newNote
        });

    } catch (error) {
        console.error("Error procesando la imagen:", error);
        res.status(500).json({ error: 'Error al procesar la imagen' });
    }
});

// Nueva ruta para subir recortes
router.post('/upload-crop', upload.single('image'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se subió ninguna imagen' });
        }

        const ext = path.extname(req.file.originalname) || '.png';
        const filename = `crop-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        const targetPath = path.join(process.cwd(), 'uploads', filename);

        // Guardar el buffer en el disco
        await fs.promises.writeFile(targetPath, req.file.buffer);

        // Retornar la URL estática
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const imageUrl = `${baseUrl}/uploads/${filename}`;

        res.json({
            status: 'success',
            url: imageUrl,
            filename
        });
    } catch (error) {
        console.error("Error al guardar el recorte:", error);
        res.status(500).json({ error: 'Error al guardar el recorte' });
    }
});

export default router;
