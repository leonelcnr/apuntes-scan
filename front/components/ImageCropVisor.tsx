"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { useNoteStore } from "../store/useNoteStore";
import { type CanvasNode } from "../store/canvas.types";
import { Dropzone } from "./Dropzone";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  Scissors,
  RefreshCw,
  Image as ImageIcon,
  Trash2,
  Loader2,
} from "lucide-react";


export const ImageCropVisor = () => {
  const {
    imageUrl,
    clearNote,
    uploadCrop,
    isUploadingCrop,
    crops,
    deleteCrop,
    addCanvasNode,
  } = useNoteStore();



  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Resetear crop local cuando la imagen cambia
  useEffect(() => {
    setCrop(undefined);
    setCompletedCrop(null);
  }, [imageUrl]);

  // Función para obtener la imagen recortada en un Blob
  const getCroppedImgBlob = (
    image: HTMLImageElement,
    crop: PixelCrop,
  ): Promise<Blob> => {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = crop.width;
    canvas.height = crop.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return Promise.reject(
        new Error("No se pudo obtener el contexto 2D del Canvas"),
      );
    }

    // Configurar calidad de imagen
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height,
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Canvas vacío o error al generar el Blob"));
            return;
          }
          resolve(blob);
        },
        "image/png",
        1.0,
      );
    });
  };

  const handleConfirmCrop = async () => {
    if (
      !imgRef.current ||
      !completedCrop ||
      completedCrop.width === 0 ||
      completedCrop.height === 0
    ) {
      return;
    }

    try {
      const blob = await getCroppedImgBlob(imgRef.current, completedCrop);
      const cropUrl = await uploadCrop(blob);

      if (cropUrl) {
        // Crear el nodo con las dimensiones exactas del recorte del usuario
        const nuevoNodo: CanvasNode = {
          id: crypto.randomUUID(),
          type: 'file',
          x: 100,
          y: 100,
          width: completedCrop.width,
          height: completedCrop.height,
          file: cropUrl,
        };

        // Agregar el nodo al canvas en el store global
        addCanvasNode(nuevoNodo);
        // Limpiar selección de crop
        setCrop(undefined);
        setCompletedCrop(null);
      }
    } catch (err) {
      console.error("Error al realizar el recorte:", err);
    }
  };

  if (!imageUrl) {
    return (
      <div className="flex flex-col gap-6 items-center justify-center p-6 bg-muted/20 border border-border/80 rounded-2xl min-h-125">
        <div className="max-w-md w-full space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Escanear Nuevo Apunte
            </h2>
            <p className="text-xs text-muted-foreground">
              Sube la foto del papel para generar el apunte.
            </p>
          </div>
          <Dropzone />
        </div>
      </div>
    );
  }

  return (
    <Card className="bg-card/45 border-border p-5 flex flex-col gap-5 rounded-2xl relative overflow-hidden backdrop-blur-sm shadow-xl lg:h-170">
      <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-2">
        <h2 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-primary" />
          Visor de Apunte
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={clearNote}
            className="text-xs border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
            disabled={isUploadingCrop}
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Cambiar Imagen
          </Button>
          <Button
            size="sm"
            onClick={handleConfirmCrop}
            disabled={
              isUploadingCrop || !completedCrop || completedCrop.width === 0
            }
            className="text-xs bg-primary hover:bg-primary/95 text-primary-foreground font-medium shadow-md flex items-center gap-1"
          >
            {isUploadingCrop ? (
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <Scissors className="h-3 w-3 mr-1" />
            )}
            Recortar Selección
          </Button>
        </div>
      </div>

      {/* Area de Recorte interactivo con scroll flexible */}
      <div className="flex-1 min-h-75 bg-background/50 rounded-xl border border-border/40 relative overflow-hidden flex items-center justify-center p-4">
        {isUploadingCrop && (
          <div className="absolute inset-0 bg-background/80 z-10 flex flex-col items-center justify-center gap-3 animate-fade-in">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Procesando y guardando recorte en el servidor
            </p>
          </div>
        )}

        <div className="w-full h-full overflow-auto select-none rounded border border-border/50 flex items-start justify-center p-2 bg-muted/5">
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            className="max-h-full"
          >
            {/* img nativo: Next.js Image no soporta URLs blob: ni funciona bien con react-image-crop */}
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Apunte cargado"
              className="max-h-120 object-contain block opacity-90 select-none pointer-events-none"
            />
          </ReactCrop>
        </div>
      </div>

      {/* Recortes guardados de esta nota */}
      {crops.length > 0 && (
        <div className="space-y-2 border-t border-border/80 pt-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Recortes en esta nota ({crops.length}):
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {crops.map((item) => (
              <div
                key={item.id}
                className="shrink-0 bg-muted/20 border border-border/80 hover:border-border p-1.5 rounded-lg flex items-center gap-2 relative group transition-all"
              >
                <img
                  src={item.url}
                  className="h-10 w-10 object-cover rounded bg-background border border-border"
                  alt="Recorte"
                />
                <div className="text-[11px] pr-8 max-w-30 truncate">
                  <p className="font-semibold text-foreground">![Gráfico]</p>
                  <p className="text-muted-foreground font-mono text-[9px] truncate">
                    {item.filename}
                  </p>
                </div>

                <div className="absolute right-1.5 flex gap-1 items-center">
                  <button
                    onClick={() => deleteCrop(item.id)}
                    title="Eliminar recorte"
                    className="p-1 bg-background hover:bg-destructive/15 rounded border border-border text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
