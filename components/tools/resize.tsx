"use client";
import  { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Expand, Lock, Unlock, Monitor } from "lucide-react";
import { useCanvas } from "@/context/context";
import { IProject } from "@/hooks/useDashboard";
import { useRouter } from "next/navigation";
interface AspectRatio {
  name: string;
  ratio: [number, number];
  label: string;
}

interface UpdateProjectInput {
  projectId: string;
  width: number;
  height: number;
  canvasState: object;
}

const ASPECT_RATIOS: AspectRatio[] = [
  { name: "Instagram Story", ratio: [9, 16], label: "9:16" },
  { name: "Instagram Post", ratio: [1, 1], label: "1:1" },
  { name: "Youtube Thumbnail", ratio: [16, 9], label: "16:9" },
  { name: "Portrait", ratio: [2, 3], label: "2:3" },
  { name: "Facebook Cover", ratio: [851, 315], label: "2.7:1" },
  { name: "Twitter Header", ratio: [3, 1], label: "3:1" },
];

// ✅ Wrapped in a proper props interface instead of spreading IProject directly
interface ResizeControlsProps {
  project: IProject;
}

export function ResizeControls({ project }: ResizeControlsProps) {
  const { canvasEditor, processingMessage, setProcessingMessage } = useCanvas();
  const route = useRouter();
  const [newWidth, setNewWidth] = useState<number>(project?.width ?? 800);
  const [newHeight, setNewHeight] = useState<number>(project?.height ?? 600);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // ✅ Fixed: await response.json(), removed dead `data` state, reload only on success
  const updateProject = async ({ projectId, width, height, canvasState }: UpdateProjectInput): Promise<void> => {
    const response = await fetch(`/api/project`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, width, height, canvasState }),
    });

    const data = await response.json(); // ✅ was missing await
    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "Failed to update project");
    }

    window.location.reload(); // ✅ moved here — only runs on success
  };

  // ✅ Removed broken useEffect — reload is now handled inside updateProject

  const calculateAspectRatioDimensions = (ratio: [number, number]): { width: number; height: number } => {
    const [ratioW, ratioH] = ratio;
    const aspectRatio = ratioW / ratioH;
    const h = Math.sqrt((project.width * project.height) / aspectRatio);
    return { width: Math.round(h * aspectRatio), height: Math.round(h) };
  };

  const handleWidthChange = (value: string): void => {
    const width = parseInt(value) || 0;
    setNewWidth(width);
    if (lockAspectRatio) setNewHeight(Math.round(width * (project.height / project.width)));
    setSelectedPreset(null);
  };

  const handleHeightChange = (value: string): void => {
    const height = parseInt(value) || 0;
    setNewHeight(height);
    if (lockAspectRatio) setNewWidth(Math.round(height * (project.width / project.height)));
    setSelectedPreset(null);
  };

  const applyAspectRatio = (aspectRatio: AspectRatio): void => {
    const dims = calculateAspectRatioDimensions(aspectRatio.ratio);
    setNewWidth(dims.width);
    setNewHeight(dims.height);
    setSelectedPreset(aspectRatio.name);
  };

  const calculateViewportScale = (): number => {
    const container = canvasEditor?.getElement().parentNode as HTMLElement | null;
    if (!container) return 1;
    const scaleX = (container.clientWidth - 40) / newWidth;
    const scaleY = (container.clientHeight - 40) / newHeight;
    return Math.min(scaleX, scaleY, 1);
  };

  const handleApplyResize = async (): Promise<void> => {
    if (!canvasEditor || !project || (newWidth === project.width && newHeight === project.height)) return;
    setTimeout(() => {
      if (!project) {
        route.push("/#Login");
      }
    }, 500);
    setProcessingMessage("Resizing canvas...");
    setIsLoading(true);

    try {
      canvasEditor.setDimensions(
        { width: newWidth, height: newHeight },
        { backstoreOnly: true }
      );


      const viewportScale = calculateViewportScale();
      canvasEditor.setDimensions(
        { width: newWidth * viewportScale, height: newHeight * viewportScale },
        { backstoreOnly: false }
      );
      canvasEditor.setZoom(viewportScale);
      canvasEditor.calcOffset();
      canvasEditor.requestRenderAll();

      // ✅ Now properly awaited so errors are caught
      await updateProject({
        projectId: project._id,
        width: newWidth,
        height: newHeight,
        canvasState: canvasEditor.toJSON(),
      });
    } catch (error) {
      console.error("Error resizing canvas:", error);
      alert("Failed to resize canvas. Please try again.");
    } finally {
      setProcessingMessage(null);
      setIsLoading(false);
    }
  };

  if (!canvasEditor || !project) {
    return <div className="p-4"><p className="text-white/70 text-sm">Canvas not ready</p></div>;
  }

  const hasChanges = newWidth !== project.width || newHeight !== project.height;

  return (
    <div className="space-y-6">
      <div className="bg-slate-700/30 rounded-lg p-3">
        <h4 className="text-sm font-medium text-white mb-2">Current Size</h4>
        <div className="text-xs text-white/70">{project.width} × {project.height} pixels</div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-white">Custom Size</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLockAspectRatio((prev) => !prev)}
            className="text-white/70 hover:text-white p-1"
          >
            {lockAspectRatio ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/70 mb-1 block">Width</label>
            <Input type="number" value={newWidth} onChange={(e) => handleWidthChange(e.target.value)}
              min="100" max="5000" className="bg-slate-700 border-white/20 text-white" />
          </div>
          <div>
            <label className="text-xs text-white/70 mb-1 block">Height</label>
            <Input type="number" value={newHeight} onChange={(e) => handleHeightChange(e.target.value)}
              min="100" max="5000" className="bg-slate-700 border-white/20 text-white" />
          </div>
        </div>

        <div className="text-xs text-white/70">
          {lockAspectRatio ? "Aspect ratio locked" : "Free resize"}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-white">Aspect Ratios</h3>
        <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
          {ASPECT_RATIOS.map((ar) => {
            const dims = calculateAspectRatioDimensions(ar.ratio);
            return (
              <Button
                key={ar.name}
                variant={selectedPreset === ar.name ? "default" : "outline"}
                size="sm"
                onClick={() => applyAspectRatio(ar)}
                className={`justify-between h-auto py-2 ${selectedPreset === ar.name ? "bg-cyan-500 hover:bg-cyan-600" : "text-left"
                  }`}
              >
                <div>
                  <div className="font-medium">{ar.name}</div>
                  <div className="text-xs opacity-70">{dims.width} × {dims.height} ({ar.label})</div>
                </div>
                <Monitor className="h-4 w-4" />
              </Button>
            );
          })}
        </div>
      </div>

      {hasChanges && (
        <div className="bg-slate-700/30 rounded-lg p-3">
          <h4 className="text-sm font-medium text-white mb-2">New Size Preview</h4>
          <div className="text-xs text-white/70">
            <div>New Canvas: {newWidth} × {newHeight} pixels</div>
            <div className="text-cyan-400">
              {newWidth > project.width || newHeight > project.height ? "Canvas will be expanded" : "Canvas will be cropped"}
            </div>
            <div className="text-white/50 mt-1">Objects will maintain their current size and position</div>
          </div>
        </div>
      )}

      <Button
        onClick={handleApplyResize}
        disabled={!hasChanges || !!processingMessage || isLoading}
        className="w-full"
        variant="primary"
      >
        <Expand className="h-4 w-4 mr-2" />
        Apply Resize
      </Button>

      <div className="bg-slate-700/30 rounded-lg p-3">
        <p className="text-xs text-white/70">
          <strong>Resize Canvas:</strong> Changes canvas dimensions.<br />
          <strong>Aspect Ratios:</strong> Smart sizing based on your current canvas.<br />
          Objects maintain their size and position.
        </p>
      </div>
    </div>
  );
}

