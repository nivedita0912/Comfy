"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Wand2, InfoIcon } from "lucide-react";
import { useCanvas } from "@/context/context";
import { FabricImage, FabricObject } from "fabric";
import { Alert, AlertTitle, AlertDescription } from "../ui/alert";

type Direction = "top" | "bottom" | "left" | "right";

interface IProject {
    _id: string;
    title: string;
    originalImageUrl?: string;
    currentImageUrl?: string;
    thumbnailUrl?: string;
    width: number;
    height: number;
    canvasState?: string;
    createdAt: number;
    updatedAt: number;
}
interface DirectionConfig {
    key: Direction;
    label: string;
    icon: React.ElementType;
}

interface Dimensions {
    width: number;
    height: number;
}

interface UpdateProjectParams {
    projectId: string;
    currentImageUrl: string;
    canvasState: object;
}

const DIRECTIONS: DirectionConfig[] = [
    { key: "top", label: "Top", icon: ArrowUp },
    { key: "bottom", label: "Bottom", icon: ArrowDown },
    { key: "left", label: "Left", icon: ArrowLeft },
    { key: "right", label: "Right", icon: ArrowRight },
];

const FOCUS_MAP: Record<Direction, string> = {
    left: "fo-right",
    right: "fo-left",
    top: "fo-bottom",
    bottom: "fo-top",
};

const updateProject = async (_params: UpdateProjectParams): Promise<void> => {
    const response = await fetch("/api/project", {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ _params }),
    })
    const updated = await response.json();
    if (!updated.success) {
        <>
            <Alert className="text-red-800 border-red-800">
                <InfoIcon />
                <AlertTitle>Update failed </AlertTitle>
                <AlertDescription>
                    Kindly Try again in sometime
                </AlertDescription>
            </Alert>
        </>
    }
    else {
        <Alert className="text-green-400 border-green-400">
            <InfoIcon />
            <AlertTitle>Update success!! </AlertTitle>
        </Alert>
    }
};


export function AIExtenderControls({ project }: { project: IProject }) {
    const { canvasEditor, setProcessingMessage } = useCanvas();
    const [selectedDirection, setSelectedDirection] = useState<Direction | null>(null);
    const [extensionAmount, setExtensionAmount] = useState<number>(200);

    const getMainImage = (): FabricObject | null =>
        canvasEditor?.getObjects().find((obj) => obj.type === "image") ?? null;

    const getImageSrc = (image: FabricObject | null): string => {
        const img = image as FabricImage & { _element?: { src: string }; src?: string };
        return img?.getSrc?.() || img?._element?.src || img?.src || "";
    };

    const hasBackgroundRemoval = (): boolean => {
        const imageSrc = getImageSrc(getMainImage());
        return (
            imageSrc?.includes("e-bgremove") ||
            imageSrc?.includes("e-removedotbg") ||
            imageSrc?.includes("e-changebg")
        );
    };

    const calculateDimensions = (): Dimensions => {
        const image = getMainImage();
        if (!image || !selectedDirection) return { width: 0, height: 0 };

        const currentWidth = (image.width ?? 0) * (image.scaleX ?? 1);
        const currentHeight = (image.height ?? 0) * (image.scaleY ?? 1);

        const isHorizontal = (["left", "right"] as Direction[]).includes(selectedDirection);
        const isVertical = (["top", "bottom"] as Direction[]).includes(selectedDirection);

        return {
            width: Math.round(currentWidth + (isHorizontal ? extensionAmount : 0)),
            height: Math.round(currentHeight + (isVertical ? extensionAmount : 0)),
        };
    };

    const buildExtensionUrl = (imageUrl: string): string => {
        if (!imageUrl || !selectedDirection) return imageUrl;

        const baseUrl = imageUrl.split("?")[0];
        const { width, height } = calculateDimensions();

        const transformations: string[] = [
            "bg-genfill",
            `w-${width}`,
            `h-${height}`,
            "cm-pad_resize",
        ];

        const focus = FOCUS_MAP[selectedDirection];
        if (focus) transformations.push(focus);

        return `${baseUrl}?tr=${transformations.join(",")}`;
    };

    const selectDirection = (direction: Direction): void => {
        setSelectedDirection((prev) => (prev === direction ? null : direction));
    };

    const applyExtension = async (): Promise<void> => {
        const mainImage = getMainImage();
        if (!mainImage || !selectedDirection || !canvasEditor) return;

        setProcessingMessage("Extending image with AI...");

        try {
            const currentImageUrl = getImageSrc(mainImage);
            const extendedUrl = buildExtensionUrl(currentImageUrl);

            const extendedImage = await FabricImage.fromURL(extendedUrl, {
                crossOrigin: "anonymous",
            });

            const scale = Math.min(
                project.width / (extendedImage.width ?? 1),
                project.height / (extendedImage.height ?? 1),
                1
            );

            extendedImage.set({
                left: project.width / 2,
                top: project.height / 2,
                originX: "center",
                originY: "center",
                scaleX: scale,
                scaleY: scale,
                selectable: true,
                evented: true,
            });

            canvasEditor.remove(mainImage);
            canvasEditor.add(extendedImage);
            canvasEditor.setActiveObject(extendedImage);
            canvasEditor.requestRenderAll();

            await updateProject({
                projectId: project._id,
                currentImageUrl: extendedUrl,
                canvasState: canvasEditor.toJSON() as object,
            });

            setSelectedDirection(null);
        } catch (error) {
            console.error("Error applying extension:", error);
            alert("Failed to extend image. Please try again.");
        } finally {
            setProcessingMessage(null);
        }
    };

    if (!canvasEditor) {
        return <div className="p-4 text-white/70 text-sm">Canvas not ready</div>;
    }

    const mainImage = getMainImage();
    if (!mainImage) {
        return <div className="p-4 text-white/70 text-sm">Please add an image first</div>;
    }

    if (hasBackgroundRemoval()) {
        return (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                <h3 className="text-amber-400 font-medium mb-2">Extension Not Available</h3>
                <p className="text-amber-300/80 text-sm">
                    AI Extension cannot be used on images with removed backgrounds. Use
                    extension first, then remove background.
                </p>
            </div>
        );
    }

    const { width: newWidth, height: newHeight } = calculateDimensions();
    const currentImage = mainImage;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-medium text-white mb-3">
                    Select Extension Direction
                </h3>
                <p className="text-xs text-white/70 mb-3">
                    Choose one direction to extend your image
                </p>
                <div className="grid grid-cols-2 gap-3">
                    {DIRECTIONS.map(({ key, label, icon: Icon }) => (
                        <Button
                            key={key}
                            onClick={() => selectDirection(key)}
                            variant={selectedDirection === key ? "default" : "outline"}
                            className={`flex items-center gap-2 ${selectedDirection === key ? "bg-cyan-500 hover:bg-cyan-600" : ""
                                }`}
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </Button>
                    ))}
                </div>
            </div>

            <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="text-sm text-white">Extension Amount</label>
                    <span className="text-xs text-white/70">{extensionAmount}px</span>
                </div>
                <Slider
                    value={[extensionAmount]}
                    onValueChange={([value]: number[]) => setExtensionAmount(value)}
                    min={50}
                    max={500}
                    step={25}
                    className="w-full"
                    disabled={!selectedDirection}
                />
            </div>

            {selectedDirection && (
                <div className="bg-slate-700/30 rounded-lg p-3">
                    <h4 className="text-sm font-medium text-white mb-2">Extension Preview</h4>
                    <div className="text-xs text-white/70 space-y-1">
                        <div>
                            Current:{" "}
                            {Math.round((currentImage.width ?? 0) * (currentImage.scaleX ?? 1))} ×{" "}
                            {Math.round((currentImage.height ?? 0) * (currentImage.scaleY ?? 1))}px
                        </div>
                        <div className="text-cyan-400">
                            Extended: {newWidth} × {newHeight}px
                        </div>
                        <div className="text-white/50">
                            Canvas: {project.width} × {project.height}px (unchanged)
                        </div>
                        <div className="text-cyan-300">
                            Direction:{" "}
                            {DIRECTIONS.find((d) => d.key === selectedDirection)?.label}
                        </div>
                    </div>
                </div>
            )}

            <Button
                onClick={applyExtension}
                disabled={!selectedDirection}
                className="w-full"
                variant="primary"
            >
                <Wand2 className="h-4 w-4 mr-2" />
                Apply AI Extension
            </Button>

            <div className="bg-slate-700/30 rounded-lg p-3">
                <p className="text-xs text-white/70">
                    <strong>How it works:</strong> Select one direction → Set amount →
                    Apply extension. AI will intelligently fill the new area in that direction.
                </p>
            </div>
        </div>
    );
}