'use client';

import { useCallback, type ReactNode } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNoteStore } from '../store/useNoteStore';
import { type FormatoNota } from '../store/canvas.types';
import { UploadCloud, Loader2, Network, FileText } from 'lucide-react';

export const Dropzone = () => {
    const { scanNote, isLoading, formatoSalida, setFormatoSalida } = useNoteStore();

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
        <div className="flex flex-col gap-3">
            {/* Selector del formato de salida que la IA va a generar */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-medium text-muted-foreground">
                    Formato de salida
                </span>
                <div className="flex bg-background p-1 rounded-lg border border-border text-xs">
                    <SelectorFormato
                        formato="canvas"
                        activo={formatoSalida === 'canvas'}
                        disabled={isLoading}
                        onSelect={setFormatoSalida}
                        icono={<Network className="h-3 w-3" />}
                        etiqueta="Canvas"
                    />
                    <SelectorFormato
                        formato="markdown"
                        activo={formatoSalida === 'markdown'}
                        disabled={isLoading}
                        onSelect={setFormatoSalida}
                        icono={<FileText className="h-3 w-3" />}
                        etiqueta="Markdown"
                    />
                </div>
            </div>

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
                                Procesando...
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
        </div>
    );
};

// Botoncito individual del selector de formato (canvas / markdown)
const SelectorFormato = ({
    formato,
    activo,
    disabled,
    onSelect,
    icono,
    etiqueta,
}: {
    formato: FormatoNota;
    activo: boolean;
    disabled: boolean;
    onSelect: (formato: FormatoNota) => void;
    icono: ReactNode;
    etiqueta: string;
}) => (
    <button
        type="button"
        disabled={disabled}
        onClick={() => onSelect(formato)}
        className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
            activo
                ? 'bg-secondary text-secondary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
        } ${disabled ? 'cursor-not-allowed' : ''}`}
    >
        {icono}
        {etiqueta}
    </button>
);
