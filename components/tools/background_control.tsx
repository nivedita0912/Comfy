"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Trash2,
    Palette,
    Image as ImageIcon,
    Search,
    Download,
    Loader2,
} from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { useCanvas } from "@/context/context";
import { FabricImage } from "fabric";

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
interface UnsplashImage {
    id: string;
    alt_description: string;
    urls: { small: string; regular: string };
    user: { name: string };
}

export function BackgroundControls({ project }: { project: IProject }) {
    const { canvasEditor, processingMessage, setProcessingMessage } = useCanvas();
    const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [unsplashImages, setUnsplashImages] = useState<UnsplashImage[]>([]);
    const [isSearching, setIsSearching] = useState<boolean>(false);
    const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

    const getMainImage = () => {
        if (!canvasEditor) return null;
        const objects = canvasEditor.getObjects();
        return objects.find((obj) => obj.type === "image") || null;
    };

    const handleBackgroundRemoval = async () => {
        const mainImage = getMainImage();
        if (!mainImage || !project) return;
        if (!canvasEditor) return;
        setProcessingMessage("Removing background with AI...");

        try {
            console.log(project);
            const CurrentImageUrl = project?.currentImageUrl || project?.originalImageUrl;
            console.log(project?.currentImageUrl);
            if (!CurrentImageUrl) {
                alert("No image URL found for this project.");
                return;
            }

            const bgRemovedUrl = CurrentImageUrl.includes("ik.imagekit.io")
                ? `${CurrentImageUrl.split("?")[0]}?tr=e-bgremove`
                : CurrentImageUrl;

            const processedImage = await FabricImage.fromURL(bgRemovedUrl, {
                crossOrigin: "anonymous",
            });

            const currentProps = {
                left: mainImage.left,
                top: mainImage.top,
                scaleX: mainImage.scaleX,
                scaleY: mainImage.scaleY,
                angle: mainImage.angle,
                originX: mainImage.originX,
                originY: mainImage.originY,
            };

            canvasEditor.remove(mainImage);
            processedImage.set(currentProps);
            canvasEditor.add(processedImage);
            processedImage.setCoords();
            canvasEditor.setActiveObject(processedImage);
            canvasEditor.calcOffset();
            canvasEditor.requestRenderAll();
        } catch (error) {
            console.error("Error removing background:", error);
            alert("Failed to remove background. Please try again.");
        } finally {
            setProcessingMessage(null);
        }
    };

    const handleColorBackground = () => {
        if (!canvasEditor) return;
        canvasEditor.backgroundColor = backgroundColor;
        canvasEditor.requestRenderAll();
    };

    const handleRemoveBackground = () => {
        if (!canvasEditor) return;
        canvasEditor.backgroundColor = "";
        canvasEditor.backgroundImage = undefined;
        canvasEditor.requestRenderAll();
    };

    const searchUnsplashImages = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        try {
            const response = await fetch(`/api/unsplash/search?query=${encodeURIComponent(searchQuery)}`, {
                method: "GET",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
            });

            const data = await response.json();
            setUnsplashImages(data.results || []);
        } catch (error) {
            console.error("Error searching Unsplash:", error);
            alert("Failed to search images. Please try again.");
        } finally {
            setIsSearching(false);
        }
    };

    const handleImageBackground = async (imageUrl: string, imageId: string) => {
        if (!canvasEditor) return;
        setSelectedImageId(imageId);
        try {
            await fetch(`/api/unsplash/download/${imageId}`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                }
            );

            const fabricImage = await FabricImage.fromURL(imageUrl, {
                crossOrigin: "anonymous",
            });

            const canvasWidth = project.width;
            const canvasHeight = project.height;

            const scaleX = canvasWidth / fabricImage.width;
            const scaleY = canvasHeight / fabricImage.height;
            const scale = Math.max(scaleX, scaleY);

            fabricImage.set({
                scaleX: scale,
                scaleY: scale,
                originX: "center",
                originY: "center",
                left: canvasWidth / 2,
                top: canvasHeight / 2,
            });

            canvasEditor.backgroundImage = fabricImage;
            canvasEditor.requestRenderAll();
        } catch (error) {
            console.error("Error setting background image:", error);
            alert("Failed to set background image. Please try again.");
        } finally {
            setSelectedImageId(null);
        }
    };

    const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") searchUnsplashImages();
    };

    if (!canvasEditor) {
        return (
            <div className="p-4">
                <p className="text-white/70 text-sm">Canvas not ready</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 relative h-full">
            {/* AI Background Removal */}
            <div className="space-y-4 pb-4 border-b border-white/10">
                <div>
                    <h3 className="text-sm font-medium text-white mb-2">
                        AI Background Removal
                    </h3>
                    <p className="text-xs text-white/70 mb-4">
                        Automatically remove the background from your image using AI
                    </p>
                </div>
                <Button
                    onClick={handleBackgroundRemoval}
                    disabled={!!processingMessage || !getMainImage()}
                    className="w-full"
                    variant="primary"
                >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove Image Background
                </Button>
                {!getMainImage() && (
                    <p className="text-xs text-amber-400">
                        Please add an image to the canvas first to remove its background
                    </p>
                )}
            </div>

            <Tabs defaultValue="color" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-700/50">
                    <TabsTrigger
                        value="color"
                        className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                    >
                        <Palette className="h-4 w-4 mr-2" />
                        Color
                    </TabsTrigger>
                    <TabsTrigger
                        value="image"
                        className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                    >
                        <ImageIcon className="h-4 w-4 mr-2" />
                        Image
                    </TabsTrigger>
                </TabsList>

                {/* Color Tab */}
                <TabsContent value="color" className="space-y-4 mt-6">
                    <div>
                        <h3 className="text-sm font-medium text-white mb-2">
                            Solid Color Background
                        </h3>
                        <p className="text-xs text-white/70 mb-4">
                            Choose a solid color for your canvas background
                        </p>
                    </div>
                    <div className="space-y-4">
                        <HexColorPicker
                            color={backgroundColor}
                            onChange={setBackgroundColor}
                            style={{ width: "100%" }}
                        />
                        <div className="flex items-center gap-2">
                            <Input
                                value={backgroundColor}
                                onChange={(e) => setBackgroundColor(e.target.value)}
                                placeholder="#ffffff"
                                className="flex-1 bg-slate-700 border-white/20 text-white"
                            />
                            <div
                                className="w-10 h-10 rounded border border-white/20"
                                style={{ backgroundColor }}
                            />
                        </div>
                        <Button onClick={handleColorBackground} className="w-full" variant="primary">
                            <Palette className="h-4 w-4 mr-2" />
                            Apply Color
                        </Button>
                    </div>
                </TabsContent>

                {/* Image Tab */}
                <TabsContent value="image" className="space-y-4 mt-6">
                    <div>
                        <h3 className="text-sm font-medium text-white mb-2">
                            Image Background
                        </h3>
                        <p className="text-xs text-white/70 mb-4">
                            Search and use high-quality images from Unsplash
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearchKeyPress}
                            placeholder="Search for backgrounds..."
                            className="flex-1 bg-slate-700 border-white/20 text-white"
                        />
                        <Button
                            onClick={searchUnsplashImages}
                            disabled={isSearching || !searchQuery.trim()}
                            variant="primary"
                        >
                            {isSearching ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Search className="h-4 w-4" />
                            )}
                        </Button>
                    </div>

                    {unsplashImages.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-white">
                                Search Results ({unsplashImages.length})
                            </h4>
                            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                                {unsplashImages.map((image) => (
                                    <div
                                        key={image.id}
                                        className="relative group cursor-pointer rounded-lg overflow-hidden border border-white/10 hover:border-cyan-400 transition-colors"
                                        onClick={() => handleImageBackground(image.urls.regular, image.id)}
                                    >
                                        <img
                                            src={image.urls.small}
                                            alt={image.alt_description || "Background image"}
                                            className="w-full h-24 object-cover"
                                        />
                                        {selectedImageId === image.id && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <Loader2 className="h-5 w-5 animate-spin text-white" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                            <Download className="h-5 w-5 text-white" />
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1">
                                            <p className="text-xs text-white/80 truncate">
                                                by {image.user.name}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!isSearching && unsplashImages.length === 0 && searchQuery && (
                        <div className="text-center py-8">
                            <ImageIcon className="h-12 w-12 text-white/30 mx-auto mb-3" />
                            <p className="text-white/70 text-sm">
                                No images found for "{searchQuery}"
                            </p>
                            <p className="text-white/50 text-xs">Try a different search term</p>
                        </div>
                    )}

                    {!searchQuery && unsplashImages.length === 0 && (
                        <div className="text-center py-8">
                            <Search className="h-12 w-12 text-white/30 mx-auto mb-3" />
                            <p className="text-white/70 text-sm">Search for background images</p>
                            <p className="text-white/50 text-xs">Powered by Unsplash</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            <div className="pt-4 border-t border-white/10 bottom-0 w-full">
                <Button onClick={handleRemoveBackground} className="w-full" variant="outline">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Canvas Background
                </Button>
            </div>
        </div>
    );
}