'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useNoteStore } from '../store/useNoteStore';
import { Card } from './ui/card';
import { 
    FileText, 
    Eye, 
    Columns, 
    Loader2, 
    Heading1, 
    Heading2, 
    Bold, 
    List, 
    Code, 
    Image as ImageIcon,
    AlertCircle,
    CheckCircle
} from 'lucide-react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';


export const NoteEditor = () => {
    const { 
        markdownContent, 
        setMarkdownContent, 
        isLoading, 
        error 
    } = useNoteStore();

    // Modos de vista: 'editor' | 'preview' | 'split'
    const [viewMode, setViewMode] = useState<'editor' | 'preview' | 'split'>('split');

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMarkdownContent(e.target.value);
    };

    const insertText = (before: string, after: string = '') => {
        const textarea = document.getElementById('markdown-textarea') as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = textarea.value;
        const selected = text.substring(start, end);
        const replacement = before + selected + after;

        const newContent = text.substring(0, start) + replacement + text.substring(end);
        setMarkdownContent(newContent);

        // Hacer foco y re-seleccionar
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
        }, 50);
    };

    // Componentes personalizados para renderizar el Markdown de forma ultra estética sin Tailwind Typography
    const markdownComponents = {
        h1: ({ ...props }) => <h1 className="text-2xl font-bold text-foreground mt-6 mb-3 pb-2 border-b border-border" {...props} />,
        h2: ({ ...props }) => <h2 className="text-xl font-bold text-foreground/90 mt-5 mb-2.5 pb-1 border-b border-border/60" {...props} />,
        h3: ({ ...props }) => <h3 className="text-lg font-semibold text-foreground/80 mt-4 mb-2" {...props} />,
        p: ({ ...props }) => <p className="text-sm text-foreground/80 leading-relaxed mb-4" {...props} />,
        ul: ({ ...props }) => <ul className="list-disc pl-6 mb-4 text-sm text-foreground/80 space-y-1.5" {...props} />,
        ol: ({ ...props }) => <ol className="list-decimal pl-6 mb-4 text-sm text-foreground/80 space-y-1.5" {...props} />,
        li: ({ ...props }) => <li className="text-foreground/80" {...props} />,
        code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match;
            return isInline ? (
                <code className="bg-muted text-primary font-mono px-1.5 py-0.5 rounded text-xs border border-border/30" {...props}>
                    {children}
                </code>
            ) : (
                <pre className="bg-background p-4 rounded-xl border border-border overflow-x-auto my-4">
                    <code className="text-xs text-foreground/80 font-mono" {...props}>
                        {children}
                    </code>
                </pre>
            );
        },
        blockquote: ({ ...props }) => (
            <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground bg-muted/40 py-2 rounded-r-lg my-4" {...props} />
        ),
        table: ({ ...props }) => (
            <div className="overflow-x-auto my-5 rounded-lg border border-border">
                <table className="w-full text-sm border-collapse text-left text-foreground/80" {...props} />
            </div>
        ),
        thead: ({ ...props }) => <thead className="bg-muted text-xs font-semibold text-muted-foreground border-b border-border" {...props} />,
        tbody: ({ ...props }) => <tbody className="divide-y divide-border/50" {...props} />,
        tr: ({ ...props }) => <tr className="hover:bg-muted/30 transition-colors" {...props} />,
        th: ({ ...props }) => <th className="px-4 py-3 font-medium" {...props} />,
        td: ({ ...props }) => <td className="px-4 py-3 text-muted-foreground font-normal" {...props} />,
        img: ({ src, alt, ...props }: any) => {
            if (!src) return null;
            return (
                <span className="block my-6 flex flex-col items-center gap-2">
                    <img 
                        src={src} 
                        alt={alt} 
                        className="max-h-[300px] object-contain rounded-xl border border-border shadow bg-background p-1 hover:scale-[1.01] transition-transform" 
                        {...props} 
                    />
                    {alt && <span className="text-[11px] text-muted-foreground italic">{alt}</span>}
                </span>
            );
        },
        a: ({ ...props }) => <a className="text-primary hover:underline font-medium" {...props} />
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4 items-center justify-center p-6 bg-muted/20 border border-border/80 rounded-2xl min-h-[500px]">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <div className="text-center space-y-1">
                    <p className="text-sm font-medium text-foreground/85">El modelo está transcribiendo el apunte...</p>
                    <p className="text-xs text-muted-foreground">Esto suele tomar entre 5 y 10 segundos según el tamaño del texto.</p>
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

    if (markdownContent === null) {
        return (
            <div className="flex flex-col gap-4 items-center justify-center p-6 bg-muted/20 border border-border/80 rounded-2xl min-h-[500px]">
                <FileText className="h-10 w-10 text-muted-foreground/50" />
                <div className="text-center space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Sin apunte cargado</p>
                    <p className="text-xs text-muted-foreground/75">Sube una imagen de tu apunte a la izquierda para ver el Markdown transcrito.</p>
                </div>
            </div>
        );
    }

    return (
        <Card className="bg-card/45 border-border p-5 flex flex-col gap-4 rounded-2xl backdrop-blur-sm shadow-xl min-h-[500px] lg:h-[680px] flex-1 overflow-hidden">
            {/* Header / View Switcher */}
            <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-2">
                <div className="flex bg-background p-1 rounded-lg border border-border text-xs">
                    <button 
                        onClick={() => setViewMode('editor')}
                        className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${viewMode === 'editor' ? 'bg-secondary text-secondary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <FileText className="h-3 w-3" />
                        Editor
                    </button>
                    <button 
                        onClick={() => setViewMode('preview')}
                        className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${viewMode === 'preview' ? 'bg-secondary text-secondary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <Eye className="h-3 w-3" />
                        Previsualizar
                    </button>
                    <button 
                        onClick={() => setViewMode('split')}
                        className={`hidden lg:flex px-3 py-1.5 rounded-md font-medium transition-all items-center gap-1.5 ${viewMode === 'split' ? 'bg-secondary text-secondary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <Columns className="h-3 w-3" />
                        Ambos (Split)
                    </button>
                </div>
                
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                    <CheckCircle className="h-3.5 w-3.5 text-primary" />
                    Sincronizado con IA
                </div>
            </div>

            {/* Quick insert toolbar (Only visible if editor is active) */}
            {viewMode !== 'preview' && (
                <div className="bg-background/80 border border-border/80 px-3 py-1.5 rounded-lg flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mr-2">Insertar:</span>
                    <button 
                        onClick={() => insertText('# ', '\n')}
                        title="Título Principal"
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs flex items-center gap-1"
                    >
                        <Heading1 className="h-3.5 w-3.5" />
                    </button>
                    <button 
                        onClick={() => insertText('## ', '\n')}
                        title="Subtítulo"
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs flex items-center gap-1"
                    >
                        <Heading2 className="h-3.5 w-3.5" />
                    </button>
                    <button 
                        onClick={() => insertText('**', '**')}
                        title="Negrita"
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs"
                    >
                        <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button 
                        onClick={() => insertText('- ', '\n')}
                        title="Lista"
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs"
                    >
                        <List className="h-3.5 w-3.5" />
                    </button>
                    <button 
                        onClick={() => insertText('`', '`')}
                        title="Código"
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs"
                    >
                        <Code className="h-3.5 w-3.5" />
                    </button>
                    <div className="w-px h-4 bg-border mx-1"></div>
                    <button 
                        onClick={() => insertText('$$ ', ' $$')}
                        className="px-2 py-0.5 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground font-mono text-[10px] font-bold"
                        title="Fórmula matemática LaTeX"
                    >
                        Fórmula
                    </button>
                    <button 
                        onClick={() => insertText('![Texto descriptivo](', ')')}
                        className="p-1 hover:bg-muted border border-transparent hover:border-border/50 rounded text-muted-foreground hover:text-foreground text-xs flex items-center gap-1"
                        title="Tag de Imagen"
                    >
                        <ImageIcon className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}

            {/* Workspace Area */}
            <div className="flex-1 flex gap-5 h-[0px] overflow-hidden">
                {/* Editor textarea */}
                {(viewMode === 'editor' || viewMode === 'split') && (
                    <div className="flex-1 flex flex-col min-w-[200px] h-full">
                        <textarea
                            id="markdown-textarea"
                            value={markdownContent || ''}
                            onChange={handleTextChange}
                            className="flex-1 w-full bg-background border border-border/80 rounded-xl p-4 font-mono text-sm text-foreground focus:outline-none focus:border-primary/80 resize-none overflow-y-auto leading-relaxed"
                            placeholder="Comienza a escribir o escanea un apunte..."
                        />
                    </div>
                )}

                {/* Preview div */}
                {(viewMode === 'preview' || (viewMode === 'split' && typeof window !== 'undefined' && window.innerWidth >= 1024)) && (
                    <div className="flex-1 bg-background/35 border border-border/50 rounded-xl p-5 overflow-y-auto h-full">
                        <div className="prose prose-invert max-w-none wrap-break-word">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm, remarkMath]}
                                rehypePlugins={[rehypeKatex]}
                                components={markdownComponents}
                            >
                                {markdownContent || '*El editor está vacío. Escribe algo para previsualizarlo.*'}
                            </ReactMarkdown>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};
