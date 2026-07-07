'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNoteStore } from '../store/useNoteStore';
import { UploadCloud, Loader2 } from 'lucide-react';

export const Dropzone = () => {
    const { scanNote, isLoading } = useNoteStore();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            scanNote(acceptedFiles[0]);
        }
    }, [scanNote]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        multiple: false,
        disabled: isLoading,
    });

    return (
        <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 focus:outline-none
        ${isDragActive ? 'border-primary bg-muted/50' : 'border-border hover:border-muted-foreground'}
        ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
      `}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center gap-4">
                {isLoading ? (
                    <>
                        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                        <p className="text-sm font-medium text-muted-foreground">
                            El modelo está procesando el apunte... Esto puede tardar unos segundos.
                        </p>
                    </>
                ) : (
                    <>
                        <UploadCloud className={`h-10 w-10 transition-colors ${isDragActive ? 'text-primary' : 'text-muted-foreground'}`} />
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-foreground">
                                {isDragActive ? 'Soltá la imagen acá' : 'Arrastrá la foto de tu apunte aquí'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                o hacé clic para buscar en tu equipo (PNG, JPG de hasta 5MB)
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};