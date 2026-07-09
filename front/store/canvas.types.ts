export type NodeType = "text" | "file";

export type FormatoNota = "canvas" | "markdown";

export type FormatoResultado = { format: 'canvas'; canvas: ObsidianCanvas } | { format: 'markdown'; content: string }

export interface ResultadoScan {
  status: string;
  formato: FormatoNota;
  canvas?: ObsidianCanvas;
  markdown?: string;
}

export interface CanvasNode {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  file?: string;
}

export interface CanvasEdge {
  id: string;
  fromNode: string;
  fromSide: "top" | "right" | "bottom" | "left";
  toNode: string;
  toSide: "top" | "right" | "bottom" | "left";
}

export interface ObsidianCanvas {
  nodes: CanvasNode[];
  edges?: CanvasEdge[];
}
