"use client";
import { createContext, Dispatch, SetStateAction, useContext } from "react";
import { Canvas } from "fabric"; // ✅ not "fabric/node"

interface CanvasContextType {
  canvasEditor: Canvas | null;
  setCanvasEditor: Dispatch<SetStateAction<Canvas | null>>; // ✅ null inside SetStateAction
  activeTool: string;
  onToolChange: Dispatch<SetStateAction<string>>;
  processingMessage: string | null;
  setProcessingMessage: Dispatch<SetStateAction<string | null>>;
}

export const CanvasContext = createContext<CanvasContextType | null>(null);

export const useCanvas = () => {
  const context = useContext(CanvasContext);
  if (!context) {
    throw new Error("useCanvas must be used within a CanvasContext.Provider");
  }
  return context;
};