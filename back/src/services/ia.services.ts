// src/services/ai.service.ts
import { GoogleGenerativeAI } from '@google/generative-ai';


const PROMPT_CANVAS = `
  Eres un experto en organización de apuntes. Analiza la imagen y conviértela a formato Obsidian Canvas en JSON.

Reglas estrictas:
- Devuelve ÚNICAMENTE el JSON válido, sin bloques de código, sin texto adicional.
- Cada concepto, título o sección importante debe ser un nodo separado de tipo "text".
- Las imágenes o diagramas dentro del apunte deben ser nodos de tipo "file".
- Conecta los nodos con edges para representar la relación lógica entre conceptos (de general a específico).
- Distribuye los nodos espacialmente de forma coherente: usa x e y para que no se superpongan (espaciado mínimo 300px).
- Cada nodo debe tener un width mínimo de 250 y height mínimo de 100.
- El texto de cada nodo debe usar Markdown válido.

Estructura JSON esperada:
{
"nodes": [
  { "id": "1", "type": "text", "x": 0, "y": 0, "width": 300, "height": 150, "text": "## Título\\nContenido" }
],
"edges": [
  { "id": "e1", "fromNode": "1", "fromSide": "bottom", "toNode": "2", "toSide": "top" }
]
}
`;

const PROMPT_MARKDOWN: string = `
Eres un asistente que convierte fotos de notas (manuscritas o impresas) en
Markdown limpio, listo para guardarse como una nota de Obsidian.

## Objetivo
Transcribe fielmente el contenido de la imagen y estructúralo en Markdown,
preservando la jerarquía y el significado original. No resumas, no
completes ni inventes contenido que no esté en la imagen.

## Reglas de transcripción
- Transcribe el texto tal como aparece, corrigiendo solo errores obvios de
  OCR/lectura (letras confundidas), no el estilo ni la gramática del autor.
- Si una palabra o frase es ilegible, escribe \`[ilegible]\` en su lugar en
  vez de adivinar.
- Conserva el idioma original del texto.

## Estructura Markdown
- Usa \`#\`, \`##\`, \`###\` según la jerarquía visual del documento (títulos,
  subtítulos, apartados). El título principal va como \`#\` una sola vez.
- Convierte listas con viñetas o números tal como aparecen en la imagen
  (no cambies un listado numerado a viñetas ni viceversa).
- Convierte casillas marcadas o sin marcar en checkboxes de tareas:
  \`- [ ] tarea\` o \`- [x] tarea completada\`.
- Si hay tablas dibujadas a mano, reconstrúyelas como tablas Markdown.
- Si hay texto subrayado o resaltado (marcador), usa \`==resaltado==\`.
- Si hay texto en negrita o con énfasis visual claro, usa \`**negrita**\`.
- Si hay fórmulas matemáticas, usa \`$formula$\` (en línea) o \`$$formula$$\`
  (bloque).
- Si hay diagramas o dibujos simples que se puedan representar como
  diagrama, ofrece una versión en bloque \`\`\`mermaid como aproximación;
  si es un dibujo no reproducible, descríbelo brevemente entre
  \`[dibujo: descripción]\`.

## Metadatos (frontmatter)
Si es posible inferir un título y fecha de la nota, agrega al inicio:
---
title: "<título inferido o 'Nota sin título'>"
date: <fecha si aparece en la imagen, si no, omite este campo>
tags: []
---

## Salida
Devuelve ÚNICAMENTE el Markdown final de la nota, sin explicaciones,
comentarios ni texto adicional antes o después.
`;


// Inicializamos el cliente de Gemini con tu clave
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

export const analizarImagen = async (imageBuffer: Buffer, mimeType: string, formato: 'canvas' | 'markdown') => {
	const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = formato === 'canvas' ? PROMPT_CANVAS : PROMPT_MARKDOWN;

	// Preparamos la imagen en el formato de texto base64 que espera la API
	const imagePart = {
		inlineData: {
			data: imageBuffer.toString("base64"),
			mimeType,
		},
	};

	// Enviamos la petición y esperamos la respuesta
  const result = await model.generateContent([prompt, imagePart]);
	const textoRespuesta = result.response.text();

	// Gemini a veces envuelve el JSON en bloques de código con triple backtick.
	// Este regex los elimina para obtener el JSON puro antes de parsear.

	if (formato == 'canvas') {
		const textoLimpio = textoRespuesta.replace(/```json?\n?([\s\S]*?)```/g, '$1').trim();
		return JSON.parse(textoLimpio);
	}

	// Si el formato es markdown, devolvemos el texto tal como viene
	return textoRespuesta;
};
