import { useCanvas } from "@/context/context";
import { Canvas, FabricImage, TEvent, TPointerEventInfo } from "fabric";
import { useEffect, useRef, useState, useCallback } from "react";

export type ToolType = "crop" | "text" | "draw" | "filter" | "resize" | null;

interface IProject {
    _id: string;
    title: string;
    thumbnailUrl?: string;
    updatedAt: number;
    width: number;
    height: number;
    currentImageUrl?: string;
    originalImageUrl?: string;
    canvasState?: string;
}

interface ICanvasEditor {
    canvasEditor: Canvas | null;
    setCanvasEditor: React.Dispatch<React.SetStateAction<Canvas | null>>;
    activeTool: ToolType;
    onToolChange: ((tool: ToolType) => void) | undefined;
}

const updateProject = async ({
    projectId,
    canvasState,
}: {
    projectId: string;
    canvasState: string;
}): Promise<unknown> => {
    const response = await fetch(`/api/project`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectId,canvasState }),
    });

    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");

    if (!response.ok) {
        const message = isJson
            ? ((await response.json()) as { message?: string })?.message
            : await response.text();
        throw new Error(message ?? `Request failed: ${response.status}`);
    }

    return isJson ? response.json() : null;
};

function CanvasEditor({ project }: { project: IProject }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // useCanvas returns the context value typed as ICanvasEditor
    const { canvasEditor, setCanvasEditor, activeTool, onToolChange } =
        useCanvas() as ICanvasEditor;

    // Always-current ref to the canvas instance — avoids stale closures in
    // event handlers that are registered once and never re-registered.
    const canvasEditorRef = useRef<Canvas | null>(null);
    // Keep the ref in sync with the context state on every render
    canvasEditorRef.current = canvasEditor;

    // Always-current ref to the project id for the same reason
    const projectIdRef = useRef<string>(project._id);
    projectIdRef.current = project._id;

    const [isLoading, setIsLoading] = useState(true);

    const calculateViewportScale = useCallback((): number => {
        if (!containerRef.current) return 1;
        const container = containerRef.current;
        const containerWidth = container.clientWidth - 40;
        const containerHeight = container.clientHeight - 40;
        const scaleX = containerWidth / project.width;
        const scaleY = containerHeight / project.height;
        return Math.min(scaleX, scaleY, 1);
    }, [project]);

    // Uses refs so this callback is stable (never needs to change) and always
    // reads the latest canvas + projectId without stale closure issues.
    const saveCanvasState = useCallback(async () => {
        const canvas = canvasEditorRef.current;
        if (!canvas) return;
        try {
            const canvasJSON = JSON.stringify(canvas.toJSON());
            await updateProject({
                projectId: projectIdRef.current,
                canvasState: canvasJSON,
            });
        } catch (error) {
            console.error("Error saving canvas state:", error);
        }
    }, []); // stable — no deps needed because it reads from refs

    // Canvas initialization
    useEffect(() => {
        if (!canvasRef.current || canvasEditor) return;

        const initializeCanvas = async () => {
            setIsLoading(true);

            const viewportScale = calculateViewportScale();
            const canvas = new Canvas(canvasRef.current!, {
                width: project.width,
                height: project.height,
                backgroundColor: "#ffffff",
                preserveObjectStacking: true,
                controlsAboveOverlay: true,
                selection: true,
                hoverCursor: "move",
                moveCursor: "move",
                defaultCursor: "default",
                allowTouchScrolling: false,
                renderOnAddRemove: true,
                skipTargetFind: false,
            });

            canvas.setDimensions(
                {
                    width: project.width * viewportScale,
                    height: project.height * viewportScale,
                },
                { backstoreOnly: false }
            );
            canvas.setZoom(viewportScale);

            const scaleFactor = window.devicePixelRatio || 1;
            if (scaleFactor > 1) {
                canvas.getElement().width = project.width * scaleFactor;
                canvas.getElement().height = project.height * scaleFactor;
                canvas.getContext().scale(scaleFactor, scaleFactor);
            }

            if (project.canvasState) {
                try {
                    await canvas.loadFromJSON(project.canvasState);
                    canvas.requestRenderAll();
                } catch (error) {
                    console.error("Error loading canvas state:", error);
                }
            } else if (project.currentImageUrl ?? project.originalImageUrl) {
                try {
                    const imageUrl =
                        project.currentImageUrl ?? project.originalImageUrl!;
                    const fabricImage = await FabricImage.fromURL(imageUrl, {
                        crossOrigin: "anonymous",
                    });

                    const imgAspectRatio = fabricImage.width / fabricImage.height;
                    const canvasAspectRatio = project.width / project.height;
                    const scale =
                        imgAspectRatio > canvasAspectRatio
                            ? project.width / fabricImage.width
                            : project.height / fabricImage.height;

                    fabricImage.set({
                        left: project.width / 2,
                        top: project.height / 2,
                        originX: "center",
                        originY: "center",
                        scaleX: scale,
                        scaleY: scale,
                        selectable: true,
                        evented: true,
                    });

                    canvas.add(fabricImage);
                    canvas.centerObject(fabricImage);
                } catch (error) {
                    console.error("Error loading project image:", error);
                }
            }

            canvas.calcOffset();
            canvas.requestRenderAll();
            setCanvasEditor(canvas);
            setTimeout(() => window.dispatchEvent(new Event("resize")), 500);
            setIsLoading(false);
        };

        initializeCanvas();

        // Cleanup: dispose only the canvas created in *this* effect run
        return () => {
            setCanvasEditor((prev) => {
                if (prev) {
                    prev.dispose();
                }
                return null;
            });
        };
    }, [project]); // eslint-disable-line react-hooks/exhaustive-deps

    const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!canvasEditor) return;

        const handleCanvasChange = () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
            saveTimeoutRef.current = setTimeout(saveCanvasState, 2000);
        };

        canvasEditor.on("object:modified", handleCanvasChange);
        canvasEditor.on("object:added", handleCanvasChange);
        canvasEditor.on("object:removed", handleCanvasChange);

        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
            canvasEditor.off("object:modified", handleCanvasChange);
            canvasEditor.off("object:added", handleCanvasChange);
            canvasEditor.off("object:removed", handleCanvasChange);
        };
    }, [canvasEditor, saveCanvasState]);

    // Cursor based on active tool
    useEffect(() => {
        if (!canvasEditor) return;
        if (activeTool === "crop") {
            canvasEditor.defaultCursor = "crosshair";
            canvasEditor.hoverCursor = "crosshair";
        } else {
            canvasEditor.defaultCursor = "default";
            canvasEditor.hoverCursor = "move";
        }
    }, [canvasEditor, activeTool]);

    // Responsive resize
    useEffect(() => {
        const handleResize = () => {
            if (!canvasEditor) return;
            const newScale = calculateViewportScale();
            canvasEditor.setDimensions(
                {
                    width: project.width * newScale,
                    height: project.height * newScale,
                },
                { backstoreOnly: false }
            );
            canvasEditor.setZoom(newScale);
            canvasEditor.calcOffset();
            canvasEditor.requestRenderAll();
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [canvasEditor, project, calculateViewportScale]);

    // Switch to text tool when an i-text object is selected
    useEffect(() => {
        if (!canvasEditor || !onToolChange) return;

        // Fabric v6 types the selection event payload properly
        const handleSelection = (
            e: Partial<TEvent> & { selected?: ReturnType<Canvas["getActiveObjects"]> }
        ) => {
            const selectedObject = e.selected?.[0];
            if (selectedObject?.type === "i-text") {
                onToolChange("text");
            }
        };

        canvasEditor.on("selection:created", handleSelection);
        canvasEditor.on("selection:updated", handleSelection);

        return () => {
            canvasEditor.off("selection:created", handleSelection);
            canvasEditor.off("selection:updated", handleSelection);
        };
    }, [canvasEditor, onToolChange]);

    return (
        <div
            ref={containerRef}
            className="relative flex items-center justify-center bg-secondary w-full h-full overflow-hidden"
        >
            <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `
                        linear-gradient(45deg, #64748b 25%, transparent 25%),
                        linear-gradient(-45deg, #64748b 25%, transparent 25%),
                        linear-gradient(45deg, transparent 75%, #64748b 75%),
                        linear-gradient(-45deg, transparent 75%, #64748b 75%)`,
                    backgroundSize: "20px 20px",
                    backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                }}
            />

            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-800/80 z-10">
                    <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400" />
                        <p className="text-white/70 text-sm">Loading canvas...</p>
                    </div>
                </div>
            )}

            <div className="px-5">
                <canvas id="canvas" className="border" ref={canvasRef} />
            </div>
        </div>
    );
}

export default CanvasEditor;