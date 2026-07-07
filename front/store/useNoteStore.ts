import { create } from 'zustand';
import axios from 'axios';

interface CropItem {
    id: string;
    url: string;
    filename: string;
}

interface NoteState {
    markdownContent: string | null;
    isLoading: boolean;
    isUploadingCrop: boolean;
    error: string | null;
    imageFile: File | null;
    imageUrl: string | null;
    crops: CropItem[];
    
    setImage: (file: File | null) => void;
    setMarkdownContent: (content: string | null) => void;
    scanNote: (file: File) => Promise<void>;
    uploadCrop: (blob: Blob) => Promise<string | null>;
    deleteCrop: (id: string) => void;
    clearNote: () => void;
}

export const useNoteStore = create<NoteState>((set, get) => ({
    markdownContent: null,
    isLoading: false,
    isUploadingCrop: false,
    error: null,
    imageFile: null,
    imageUrl: null,
    crops: [],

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
                error: null
            });
        } else {
            set({
                imageFile: null,
                imageUrl: null,
                crops: [],
                error: null
            });
        }
    },

    setMarkdownContent: (content) => {
        set({ markdownContent: content });
    },

    scanNote: async (file) => {
        // Primero guardamos la imagen localmente en el store
        get().setImage(file);
        set({ isLoading: true, error: null, markdownContent: null });

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await axios.post('http://localhost:3001/api/notes/scan', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            set({
                markdownContent: response.data.markdown || response.data.data?.markdownContent || '',
                isLoading: false
            });
        } catch (err: any) {
            set({
                error: err.response?.data?.error || 'Error al procesar el apunte',
                isLoading: false
            });
        }
    },

    uploadCrop: async (blob) => {
        set({ isUploadingCrop: true, error: null });
        
        const file = new File([blob], `crop-${Date.now()}.png`, { type: 'image/png' });
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await axios.post('http://localhost:3001/api/notes/upload-crop', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const newCrop: CropItem = {
                id: `crop-${Date.now()}-${Math.round(Math.random() * 1000)}`,
                url: response.data.url,
                filename: response.data.filename
            };

            set((state) => ({
                crops: [...state.crops, newCrop],
                isUploadingCrop: false
            }));

            return response.data.url;
        } catch (err: any) {
            set({
                error: err.response?.data?.error || 'Error al subir el recorte',
                isUploadingCrop: false
            });
            return null;
        }
    },

    deleteCrop: (id) => {
        set((state) => ({
            crops: state.crops.filter((crop) => crop.id !== id)
        }));
    },

    clearNote: () => {
        const currentUrl = get().imageUrl;
        if (currentUrl) {
            URL.revokeObjectURL(currentUrl);
        }
        set({
            markdownContent: null,
            error: null,
            isLoading: false,
            imageFile: null,
            imageUrl: null,
            crops: []
        });
    }
}));