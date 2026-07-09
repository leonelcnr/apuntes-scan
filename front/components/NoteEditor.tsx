'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { useNoteStore } from '../store/useNoteStore';
import { Card } from './ui/card';
import { type CanvasNode } from '../store/canvas.types';
import {
    Loader2,
    AlertCircle,
    Network,
    FileText,
    Image as ImageIcon,
    Code,
    Eye,
    CheckCircle,
} from 'lucide-react';

// Componentes personalizados para renderizar Markdown, compartidos entre
// la vista de nodo de canvas y la vista de markdown "plano".
const componentesMarkdown = {
    h1: ({ ...props }) => (
        <h1 className="text-xl font-bold text-foreground mt-4 mb-2 pb-1 border-b border-border" {...props} />
    ),
    h2: ({ ...props }) => (
        <h2 className="text-lg font-bold text-foreground/90 mt-3 mb-2" {...props} />
    ),
    h3: ({ ...props }) => (
        <h3 className="text-base font-semibold text-foreground/80 mt-2 mb-1" {...props} />
    ),
    p: ({ ...props }) => (
        <p className="text-sm text-foreground/80 leading-relaxed mb-3" {...props} />
    ),
    ul: ({ ...props }) => (
        <ul className="list-disc pl-5 mb-3 text-sm text-foreground/80 space-y-1" {...props} />
    ),
    ol: ({ ...props }) => (
        <ol className="list-decimal pl-5 mb-3 text-sm text-foreground/80 space-y-1" {...props} />
    ),
    li: ({ ...props }) => <li className="text-foreground/80" {...props} />,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    code: ({ className, children, ...props }: any) => {
        const coincideIdioma = /language-(\w+)/.exec(className || '');
        const esCodigoLinea = !coincideIdioma;
        return esCodigoLinea ? (
            <code
                className="bg-muted text-primary font-mono px-1.5 py-0.5 rounded text-xs border border-border/30"
                {...props}
            >
                {children}
            </code>
        ) : (
            <pre className="bg-background p-3 rounded-lg border border-border overflow-x-auto my-3">
                <code className="text-xs text-foreground/80 font-mono" {...props}>
                    {children}
                </code>
            </pre>
        );
    },
    blockquote: ({ ...props }) => (
        <blockquote
            className="border-l-4 border-primary pl-4 italic text-muted-foreground bg-muted/40 py-2 rounded-r-lg my-3"
            {...props}
        />
    ),
};

// Bloque reutilizable que renderiza un string de Markdown con el estilo del proyecto
const BloqueMarkdown = ({ contenido }: { contenido: string }) => (
    <div className="bg-background/50 border border-border/60 rounded-xl p-4">
        <div className="prose prose-invert max-w-none">
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath, remarkFrontmatter]}
                rehypePlugins={[rehypeKatex]}
                components={componentesMarkdown}
            >
                {contenido}
            </ReactMarkdown>
        </div>
    </div>
);

// Header con el toggle de vista (izquierda) + slot de estadísticas (derecha),
// compartido entre la vista de canvas y la de markdown.
const EncabezadoVista = ({
    modoVista,
    setModoVista,
    etiquetaPrimaria,
    iconoPrimario,
    estadisticas,
}: {
    modoVista: 'primaria' | 'json';
    setModoVista: (modo: 'primaria' | 'json') => void;
    etiquetaPrimaria: string;
    iconoPrimario: React.ReactNode;
    estadisticas?: React.ReactNode;
}) => (
    <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-2">
        <div className="flex bg-background p-1 rounded-lg border border-border text-xs">
            <button
                onClick={() => setModoVista('primaria')}
                className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                    modoVista === 'primaria'
                        ? 'bg-secondary text-secondary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
            >
                {iconoPrimario}
                {etiquetaPrimaria}
            </button>
            <button
                onClick={() => setModoVista('json')}
                className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                    modoVista === 'json'
                        ? 'bg-secondary text-secondary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
            >
                <Code className="h-3 w-3" />
                JSON
            </button>
        </div>

        {estadisticas && (
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {estadisticas}
            </div>
        )}
    </div>
);

export const NoteEditor = () => {
    const { canvas, markdownContent, resultadoFormato, isLoading, error } = useNoteStore();
    const [modoVista, setModoVista] = useState<'primaria' | 'json'>('primaria');

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4 items-center justify-center p-6 bg-muted/20 border border-border/80 rounded-2xl min-h-[500px]">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <div className="text-center space-y-1">
                    <p className="text-sm font-medium text-foreground/85">Escaneando el apunte...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col gap-4 items-center justify-center p-6 bg-destructive/10 border border-destructive/30 rounded-2xl min-h-[500px]">
                <AlertCircle className="h-10 w-10 text-destructive" />
                <div className="text-center space-y-1">
                    <p className="text-sm font-medium text-destructive">Hubo un error al procesar el apunte</p>
                    <p className="text-xs text-destructive/80">{error}</p>
                </div>
            </div>
        );
    }

    const hayResultado =
        (resultadoFormato === 'canvas' && !!canvas) ||
        (resultadoFormato === 'markdown' && !!markdownContent);

    if (!hayResultado) {
        return (
            <div className="flex flex-col gap-4 items-center justify-center p-6 bg-muted/20 border border-border/80 rounded-2xl min-h-[500px]">
                <Network className="h-10 w-10 text-muted-foreground/50" />
                <div className="text-center space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Sin apunte generado</p>
                    <p className="text-xs text-muted-foreground/75">
                        Sube una imagen de tu apunte a la izquierda para generarlo (elegí el formato arriba).
                    </p>
                </div>
            </div>
        );
    }

    // --- Vista de Markdown "plano" ---
    if (resultadoFormato === 'markdown' && markdownContent) {
        return (
            <Card className="bg-card/45 border-border p-5 flex flex-col gap-4 rounded-2xl backdrop-blur-sm shadow-xl min-h-[500px] lg:h-[680px] flex-1 overflow-hidden">
                <EncabezadoVista
                    modoVista={modoVista}
                    setModoVista={setModoVista}
                    etiquetaPrimaria="Texto"
                    iconoPrimario={<Eye className="h-3 w-3" />}
                    estadisticas={
                        <span className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            {markdownContent.length} caracteres
                        </span>
                    }
                />

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {modoVista === 'primaria' ? (
                        <BloqueMarkdown contenido={markdownContent} />
                    ) : (
                        <pre className="bg-background border border-border/80 rounded-xl p-4 text-xs font-mono text-foreground/80 overflow-x-auto whitespace-pre-wrap break-words">
                            {markdownContent}
                        </pre>
                    )}
                </div>
            </Card>
        );
    }

    // --- Vista de Canvas (nodos) ---
    if (!canvas) {
        return null;
    }

    const nodosTexto = canvas.nodes.filter((n) => n.type === 'text');
    const nodosArchivo = canvas.nodes.filter((n) => n.type === 'file');
    const cantidadConexiones = canvas.edges?.length ?? 0;

    return (
        <Card className="bg-card/45 border-border p-5 flex flex-col gap-4 rounded-2xl backdrop-blur-sm shadow-xl min-h-[500px] lg:h-[680px] flex-1 overflow-hidden">
            <EncabezadoVista
                modoVista={modoVista}
                setModoVista={setModoVista}
                etiquetaPrimaria="Nodos"
                iconoPrimario={<Eye className="h-3 w-3" />}
                estadisticas={
                    <>
                        <span className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            {nodosTexto.length} texto{nodosTexto.length !== 1 ? 's' : ''}
                        </span>
                        <span className="flex items-center gap-1">
                            <ImageIcon className="h-3.5 w-3.5" />
                            {nodosArchivo.length} imagen{nodosArchivo.length !== 1 ? 'es' : ''}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle className="h-3.5 w-3.5 text-primary" />
                            {cantidadConexiones} conexión{cantidadConexiones !== 1 ? 'es' : ''}
                        </span>
                    </>
                }
            />

            {/* Área de contenido con scroll */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {modoVista === 'primaria' ? (
                    canvas.nodes.map((nodo) => <TarjetaNodo key={nodo.id} nodo={nodo} />)
                ) : (
                    // Vista JSON cruda para inspeccionar o copiar el canvas
                    <pre className="bg-background border border-border/80 rounded-xl p-4 text-xs font-mono text-foreground/80 overflow-x-auto whitespace-pre-wrap break-words">
                        {JSON.stringify(canvas, null, 2)}
                    </pre>
                )}
            </div>
        </Card>
    );
};

// Tarjeta individual para cada nodo del canvas
const TarjetaNodo = ({ nodo }: { nodo: CanvasNode }) => {
    if (nodo.type === 'file') {
        return (
            <div className="bg-background/50 border border-border/60 rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Nodo de imagen
                </div>
                {nodo.file && (
                    // Usamos img nativo porque la URL puede ser externa (servidor del backend)
                    <img
                        src={nodo.file}
                        alt="Imagen del canvas"
                        className="max-h-48 object-contain rounded-lg border border-border bg-background"
                    />
                )}
            </div>
        );
    }

    return <BloqueMarkdown contenido={nodo.text || ''} />;
};
