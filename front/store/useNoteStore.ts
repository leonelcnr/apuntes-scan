import { create } from "zustand";
import axios from "axios";
import {
  type CanvasNode,
  type ObsidianCanvas,
  type FormatoNota,
} from "./canvas.types.js";

interface CropItem {
  id: string;
  url: string;
  filename: string;
}

interface NoteState {
  canvas: ObsidianCanvas | null;
  isLoading: boolean;
  isUploadingCrop: boolean;
  error: string | null;
  imageFile: File | null;
  imageUrl: string | null;
  crops: CropItem[];
  formatoSalida: FormatoNota;
  resultadoFormato: FormatoNota | null;
  markdownContent: string | null;

  setFormatoSalida: (format: FormatoNota) => void;
  setImage: (file: File | null) => void;
  setCanvas: (canvas: ObsidianCanvas | null) => void;
  addCanvasNode: (node: CanvasNode) => void;
  scanNote: (file: File) => Promise<void>;
  uploadCrop: (blob: Blob) => Promise<string | null>;
  deleteCrop: (id: string) => void;
  clearNote: () => void;
}

export const useNoteStore = create<NoteState>((set, get) => ({
  canvas: null,
  isLoading: false,
  isUploadingCrop: false,
  error: null,
  imageFile: null,
  imageUrl: null,
  crops: [],
  formatoSalida: "canvas",
  markdownContent: null,
  resultadoFormato: null,

  setImage: (file) => {
    const currentUrl = get().imageUrl;
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    if (file) {
      set({
        imageFile: file,
        imageUrl: URL.createObjectURL(file),
        crops: [], // Resetear los recortes cuando se cambia de imagen
        error: null,
      });
    } else {
      set({
        imageFile: null,
        imageUrl: null,
        crops: [],
        error: null,
      });
    }
  },

  setCanvas: (canvas) => {
    set({
      resultadoFormato: 'canvas',
      canvas
    });
  },

  addCanvasNode: (nodo) => {
      if (get().resultadoFormato === 'markdown') {
          console.warn('No se puede agregar un nodo: el resultado actual es markdown');
          return;
      }
      set((state) => ({
          canvas: {
              nodes: [...(state.canvas?.nodes ?? []), nodo],
              edges: state.canvas?.edges ?? [],
          },
          resultadoFormato: 'canvas', // por si no había resultado previo (canvas era null)
      }));
  },


  setFormatoSalida: (format: FormatoNota) => {
    set({ formatoSalida: format });
  },

  scanNote: async (file) => {
    // Primero guardamos la imagen localmente en el store
    get().setImage(file);
    set({
      isLoading: true,
      error: null,
      canvas: null,
      resultadoFormato: null,
      markdownContent: null,
    });

    const formData = new FormData();
    formData.append("image", file);
    formData.append("formato", get().formatoSalida);
    try {
      const response = await axios.post(
        "http://localhost:3001/api/notes/scan",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      const { canvas, formato, markdown } = response.data;
      set({
        canvas: formato === "canvas" ? canvas : null,
        markdownContent: formato === "markdown" ? markdown : null,
        resultadoFormato: formato,
        isLoading: false,
      });
    } catch (err) {
      const mensaje = axios.isAxiosError(err)
        ? err.response?.data?.error
        : undefined;
      set({
        error: mensaje || "Error al procesar el apunte",
        isLoading: false,
      });
    }
  },

  uploadCrop: async (blob) => {
    set({ isUploadingCrop: true, error: null });

    const file = new File([blob], `crop-${Date.now()}.png`, {
      type: "image/png",
    });
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await axios.post(
        "http://localhost:3001/api/notes/upload-crop",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      const newCrop: CropItem = {
        id: `crop-${Date.now()}-${Math.round(Math.random() * 1000)}`,
        url: response.data.url,
        filename: response.data.filename,
      };

      set((state) => ({
        crops: [...state.crops, newCrop],
        isUploadingCrop: false,
      }));

      return response.data.url;
    } catch (err) {
      const mensaje = axios.isAxiosError(err)
        ? err.response?.data?.error
        : undefined;
      set({
        error: mensaje || "Error al subir el recorte",
        isUploadingCrop: false,
      });
      return null;
    }
  },

  deleteCrop: (id) => {
    set((state) => ({
      crops: state.crops.filter((crop) => crop.id !== id),
    }));
  },

  clearNote: () => {
    const currentUrl = get().imageUrl;
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }
    set({
      canvas: null,
      markdownContent: null,
      resultadoFormato: null,
      error: null,
      isLoading: false,
      imageFile: null,
      imageUrl: null,
      crops: [],
    });
  },
}));
