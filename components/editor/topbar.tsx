"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowLeft, RotateCcw, RotateCw, Crop, Expand, Sliders,
  Palette, Maximize2, ChevronDown, Text, RefreshCcw, Loader2,
  Eye, Save, Download, FileImage, Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useCanvas } from "@/context/context";
import { FabricImage } from "fabric";
import { toast } from "sonner";

interface IProject {
  _id: string;
  title: string;
  thumbnailUrl?: string;
  updatedAt: number;
  width: number;
  height: number;
  originalImageUrl?: string;  // ← was missing
  currentImageUrl?: string;
  canvasState?: string;
}

const TOOLS = [
  { id: "resize", label: "Resize", icon: Expand, isActive: true },
  { id: "crop", label: "Crop", icon: Crop },
  { id: "adjust", label: "Adjust", icon: Sliders },
  { id: "text", label: "Text", icon: Text },
  { id: "background", label: "AI Background", icon: Palette, proOnly: true },
  { id: "ai_extender", label: "AI Image Extender", icon: Maximize2, proOnly: true },
  { id: "ai_edit", label: "AI Editing", icon: Eye, proOnly: true },
];

const EXPORT_FORMATS = [
  { format: "PNG", quality: 1.0, label: "PNG (High Quality)", extension: "png" },
  { format: "JPEG", quality: 0.9, label: "JPEG (90% Quality)", extension: "jpg" },
  { format: "JPEG", quality: 0.8, label: "JPEG (80% Quality)", extension: "jpg" },
  { format: "WEBP", quality: 0.9, label: "WebP (90% Quality)", extension: "webp" },
];

export function EditorTopBar({ project }: { project: IProject }) {  // ← destructured correctly
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const isUndoRedoRef = useRef(false); // ← ref, not state — reads always current
  const { activeTool, onToolChange, canvasEditor } = useCanvas();
  const [user, setUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const updateProject = async ({
    projectId,
    canvasState,
    currentImageUrl,
    activeTransformations,
    backgroundRemoved
  }: {
    projectId: string;
    canvasState: any;
    currentImageUrl?: string
    activeTransformations?: string,
    backgroundRemoved?: boolean
  }) => {
    try {
      setIsSaving(true);

      const response = await fetch(`/api/project/${projectId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          canvasState,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      return data;
    } finally {
      setIsSaving(false);
    }
  };
  useEffect(() => {
    async function getCurrentUser() {
      try {
        const response = await fetch("/api/user/me", {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoadingUser(false);
      }
    }

    getCurrentUser();
  }, []);

  const saveToUndoStack = useCallback(() => {
    if (!canvasEditor || isUndoRedoRef.current) return;
    const snapshot = JSON.stringify(canvasEditor.toJSON());
    setUndoStack((prev) => {
      const next = [...prev, snapshot];
      if (next.length > 20) next.shift();
      return next;
    });
    setRedoStack([]);
  }, [canvasEditor]);

  useEffect(() => {
    if (!canvasEditor) return;

    const initTimer = setTimeout(() => {
      if (!isUndoRedoRef.current) {
        setUndoStack([JSON.stringify(canvasEditor.toJSON())]);
      }
    }, 1000);

    let debounceTimer: ReturnType<typeof setTimeout>;
    const handleCanvasModified = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (!isUndoRedoRef.current) saveToUndoStack();
      }, 500);
    };

    canvasEditor.on("object:modified", handleCanvasModified);
    canvasEditor.on("object:added", handleCanvasModified);
    canvasEditor.on("object:removed", handleCanvasModified);
    canvasEditor.on("path:created", handleCanvasModified);

    return () => {
      clearTimeout(initTimer);
      clearTimeout(debounceTimer);
      canvasEditor.off("object:modified", handleCanvasModified);
      canvasEditor.off("object:added", handleCanvasModified);
      canvasEditor.off("object:removed", handleCanvasModified);
      canvasEditor.off("path:created", handleCanvasModified);
    };
  }, [canvasEditor, saveToUndoStack]);

  const handleUndo = async () => {
    if (!canvasEditor || undoStack.length <= 1) return;
    isUndoRedoRef.current = true;
    try {
      const newUndoStack = [...undoStack];
      const currentState = newUndoStack.pop()!; // state being left
      const previousState = newUndoStack[newUndoStack.length - 1];
      if (previousState) {
        setRedoStack((prev) => [...prev, currentState]); // ← push what we're leaving
        await canvasEditor.loadFromJSON(JSON.parse(previousState));
        canvasEditor.requestRenderAll();
        setUndoStack(newUndoStack);
        toast.success("Undid last action");
      }
    } catch (error) {
      console.error("Error during undo:", error);
      toast.error("Failed to undo action");
    } finally {
      setTimeout(() => { isUndoRedoRef.current = false; }, 100);
    }
  };

  const handleRedo = async () => {
    if (!canvasEditor || redoStack.length === 0) return;
    isUndoRedoRef.current = true;
    try {
      const newRedoStack = [...redoStack];
      const nextState = newRedoStack.pop()!;
      const currentState = JSON.stringify(canvasEditor.toJSON());
      setUndoStack((prev) => [...prev, currentState]);
      await canvasEditor.loadFromJSON(JSON.parse(nextState));
      canvasEditor.requestRenderAll();
      setRedoStack(newRedoStack);
      toast.success("Redid last action");
    } catch (error) {
      console.error("Error during redo:", error);
      toast.error("Failed to redo action");
    } finally {
      setTimeout(() => { isUndoRedoRef.current = false; }, 100);
    }
  };

  const handleToolChange = (toolId: string) => {
    const tool = TOOLS.find((t) => t.id === toolId);
    if (!tool) return;
    onToolChange(toolId);
  };

  const handleManualSave = async () => {
    if (!canvasEditor || !project) { toast.error("Canvas not ready for saving"); return; }
    try {
      await updateProject({ projectId: project._id, canvasState: canvasEditor.toJSON() });
      toast.success("Project saved successfully!");
    } catch (error) {
      console.error("Error saving project:", error);
      toast.error("Failed to save project. Please try again.");
    }
  };

  const handleExport = async (exportConfig: typeof EXPORT_FORMATS[number]) => {
    if (!canvasEditor || !project) { toast.error("Canvas not ready for export"); return; }
    if (!(user)) {
      return;
    }

    setIsExporting(true);
    setExportFormat(exportConfig.format);
    try {
      const currentZoom = canvasEditor.getZoom();
      const currentViewportTransform = [...canvasEditor.viewportTransform];

      canvasEditor.setZoom(1);
      canvasEditor.setViewportTransform([1, 0, 0, 1, 0, 0]);
      canvasEditor.setDimensions({ width: project.width, height: project.height });
      canvasEditor.requestRenderAll();

      const dataURL = canvasEditor.toDataURL({
        format: exportConfig.format.toLowerCase() as any,
        quality: exportConfig.quality,
        multiplier: 1,
      });

      canvasEditor.setZoom(currentZoom);
      canvasEditor.setViewportTransform(currentViewportTransform as any);
      canvasEditor.setDimensions({ width: project.width * currentZoom, height: project.height * currentZoom });
      canvasEditor.requestRenderAll();

      const link = document.createElement("a");
      link.download = `${project.title}.${exportConfig.extension}`;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Image exported as ${exportConfig.format}!`);
    } catch (error) {
      console.error("Error exporting image:", error);
      toast.error("Failed to export image. Please try again.");
    } finally {
      setIsExporting(false);
      setExportFormat(null);
    }
  };

  const handleResetToOriginal = async () => {
    if (!canvasEditor || !project?.originalImageUrl) {
      toast.error("No original image found to reset to");
      return;
    }
    saveToUndoStack();
    try {
      canvasEditor.clear();
      canvasEditor.backgroundColor = "#ffffff";
      canvasEditor.set("backgroundImage", null); // ← correct Fabric v6 API

      const fabricImage = await FabricImage.fromURL(project.originalImageUrl, { crossOrigin: "anonymous" });
      const scale =
        fabricImage.width / fabricImage.height > project.width / project.height
          ? project.width / fabricImage.width
          : project.height / fabricImage.height;

      fabricImage.set({
        left: project.width / 2, top: project.height / 2,
        originX: "center", originY: "center",
        scaleX: scale, scaleY: scale,
        selectable: true, evented: true,
      });
      fabricImage.filters = [];
      canvasEditor.add(fabricImage);
      canvasEditor.centerObject(fabricImage);
      canvasEditor.setActiveObject(fabricImage);
      canvasEditor.requestRenderAll();

      await updateProject({
        projectId: project._id,
        canvasState: canvasEditor.toJSON(),
        currentImageUrl: project.originalImageUrl,
        activeTransformations: undefined,
        backgroundRemoved: false,
      });
      toast.success("Canvas reset to original image");
    } catch (error) {
      console.error("Error resetting canvas:", error);
      toast.error("Failed to reset canvas. Please try again.");
    }
  };

  const canUndo = undoStack.length > 1;
  const canRedo = redoStack.length > 0;

  return (
    <>
      <div className="border-b px-6 py-3">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}
              className="text-white hover:text-gray-300">
              <ArrowLeft className="h-4 w-4 mr-2" />
              All Projects
            </Button>
          </div>

          <h1 className="font-extrabold capitalize">{project.title}</h1>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleResetToOriginal}
              disabled={isSaving || !project.originalImageUrl} className="gap-2">
              {isSaving
                ? <><Loader2 className="h-4 w-4 animate-spin" />Resetting...</>
                : <><RefreshCcw className="h-4 w-4" />Reset</>}
            </Button>

            <Button variant="primary" size="sm" onClick={handleManualSave}
              disabled={isSaving || !canvasEditor} className="gap-2">
              {isSaving
                ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</>
                : <><Save className="h-4 w-4" />Save</>}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="glass" size="sm"
                  disabled={isExporting || !canvasEditor} className="gap-2">
                  {isExporting
                    ? <><Loader2 className="h-4 w-4 animate-spin" />Exporting {exportFormat}...</>
                    : <><Download className="h-4 w-4" />Export<ChevronDown className="h-4 w-4" /></>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-slate-800 border-slate-700">
                <div className="px-3 py-2 text-sm text-white/70">
                  Export Resolution: {project.width} × {project.height}px
                </div>
                <DropdownMenuSeparator className="bg-slate-700" />
                {EXPORT_FORMATS.map((config, index) => (
                  <DropdownMenuItem key={index} onClick={() => handleExport(config)}
                    className="text-white hover:bg-slate-700 cursor-pointer flex items-center gap-2">
                    <FileImage className="h-4 w-4" />
                    <div className="flex-1">
                      <div className="font-medium">{config.label}</div>
                      <div className="text-xs text-white/50">
                        {config.format} • {Math.round(config.quality * 100)}% quality
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="bg-slate-700" />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.id;
              return (
                <Button key={tool.id} variant={isActive ? "default" : "ghost"} size="sm"
                  onClick={() => handleToolChange(tool.id)}
                  className={`gap-2 relative ${isActive ? "bg-blue-600 text-white hover:bg-blue-700" : "text-white hover:text-gray-300 hover:bg-gray-100"} ${"opacity-60"}`}>
                  <Icon className="h-4 w-4" />
                  {tool.label}
                </Button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleUndo}
              disabled={!canUndo || isUndoRedoRef.current}
              className={`text-white ${!canUndo ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-700"}`}
              title={`Undo (${undoStack.length - 1} actions available)`}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleRedo}
              disabled={!canRedo || isUndoRedoRef.current}
              className={`text-white ${!canRedo ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-700"}`}
              title={`Redo (${redoStack.length} actions available)`}>
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}