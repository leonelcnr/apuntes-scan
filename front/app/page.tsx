"use client";

import React, { useState } from "react";
import { ImageCropVisor } from "@/components/ImageCropVisor";
import { NoteEditor } from "@/components/NoteEditor";
import { useNoteStore } from "@/store/useNoteStore";
import { Sparkles, FileText, Image as ImageIcon, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { canvas, clearNote, imageFile } = useNoteStore();
  const [mobileTab, setMobileTab] = useState<"image" | "editor">("image");

  const handleSaveNote = () => {
    if (!canvas) return;
    // Exportar el canvas como archivo .canvas (formato JSON de Obsidian)
    const blob = new Blob([JSON.stringify(canvas, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `apunte-${Date.now()}.canvas`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased selection:bg-primary/30">
      {/* App Header */}
      <header className="border-b border-border bg-background/70 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2.5 rounded-xl text-primary-foreground shadow-lg shadow-primary/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight text-foreground">
                NoteScan
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold uppercase tracking-wider">
                Canvas
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground hidden sm:block">
              Convierte apuntes físicos a Canvas de Obsidian con IA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Botones de acción general */}
          {canvas !== null && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={clearNote}
                className="text-xs border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                Limpiar Todo
              </Button>
              <Button
                size="sm"
                onClick={handleSaveNote}
                className="text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-md shadow-primary/20 flex items-center gap-1.5"
              >
                <Save className="h-3.5 w-3.5" />
                Exportar .canvas
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Workspace */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 gap-6 max-w-[1600px] w-full mx-auto overflow-hidden">
        {/* Desktop Workspace (lg screens) */}
        <div className="hidden lg:grid grid-cols-12 gap-6 items-stretch h-full">
          {/* Visor de imagen (5 columns) */}
          <div className="col-span-5 xl:col-span-5">
            <ImageCropVisor />
          </div>

          {/* Visor de Canvas (7 columns) */}
          <div className="col-span-7 xl:col-span-7">
            <NoteEditor />
          </div>
        </div>

        {/* Mobile Workspace (< lg screens) */}
        <div className="flex-1 flex flex-col gap-4 lg:hidden">
          {/* Mobile Tabs Bar */}
          <div className="flex bg-muted/60 p-1 rounded-xl border border-border/80 sticky top-20 z-30 backdrop-blur-md">
            <button
              onClick={() => setMobileTab("image")}
              className={`flex-1 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                mobileTab === "image"
                  ? "bg-secondary text-secondary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              Visor & Recortes
              {imageFile && (
                <span className="inline-block w-1.5 h-1.5 bg-primary rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setMobileTab("editor")}
              className={`flex-1 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                mobileTab === "editor"
                  ? "bg-secondary text-secondary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              disabled={canvas === null}
              title={
                canvas === null
                  ? "Primero debes escanear un apunte"
                  : ""
              }
              style={{ opacity: canvas === null ? 0.5 : 1 }}
            >
              <FileText className="h-4 w-4" />
              Visor Canvas
            </button>
          </div>

          {/* Mobile Panels Container */}
          <div className="flex-1 min-h-100 flex flex-col">
            {mobileTab === "image" ? <ImageCropVisor /> : <NoteEditor />}
          </div>
        </div>
      </main>
    </div>
  );
}
