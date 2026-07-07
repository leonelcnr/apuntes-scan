// src/services/ai.service.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

// Inicializamos el cliente de Gemini con tu clave
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

export const analyzeImageToMarkdown = async (imageBuffer: Buffer, mimeType: string) => {
	// Usamos el modelo 1.5 Flash: es rapidísimo, multimodal y gratis
	const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });
	// El prompt estricto para que solo devuelva Markdown
	const prompt = `
    Actúa como un transcriptor experto de apuntes. 
    Convierte todo el texto de esta imagen a formato Markdown estructurado. 
    Respeta la jerarquía de títulos, crea listas donde corresponda y formatea cualquier fórmula matemática o código.
    Devuelve ÚNICAMENTE el código Markdown válido, sin texto introductorio.
`;

	// Preparamos la imagen en el formato de texto base64 que espera la API
	const imagePart = {
		inlineData: {
			data: imageBuffer.toString("base64"),
			mimeType,
		},
	};

	// Enviamos la petición y esperamos la respuesta
	const result = await model.generateContent([prompt, imagePart]);
	return result.response.text();
};