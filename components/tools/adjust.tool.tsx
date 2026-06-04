"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { filters } from "fabric";
import { useCanvas } from "@/context/context";
import { FabricImage } from "fabric";

interface FilterConfig {
    key: string;
    label: string;
    min: number,
    max: number,
    step: number,
    defaultValue: number;
    valueKey: string;
    transform: (value: number) => number;
    filterClass: new (options?: Record<string, unknown>) => any;
    suffix?: string;
}
const FILTER_CONFIGS: FilterConfig[] = [
    {
        key: "brightness",
        label: "Brightness",
        min: -100,
        max: 100,
        step: 1,
        defaultValue: 0,
        filterClass: filters.Brightness,
        valueKey: "brightness",
        transform: (value: number) => value / 100,
    },
    {
        key: "contrast",
        label: "Contrast",
        min: -100,
        max: 100,
        step: 1,
        defaultValue: 0,
        filterClass: filters.Contrast,
        valueKey: "contrast",
        transform: (value: number) => value / 100,
    },
    {
        key: "saturation",
        label: "Saturation",
        min: -100,
        max: 100,
        step: 1,
        defaultValue: 0,
        filterClass: filters.Saturation,
        valueKey: "saturation",
        transform: (value: number) => value / 100,
    },
    {
        key: "vibrance",
        label: "Vibrance",
        min: -100,
        max: 100,
        step: 1,
        defaultValue: 0,
        filterClass: filters.Vibrance,
        valueKey: "vibrance",
        transform: (value: number) => value / 100,
    },
    {
        key: "blur",
        label: "Blur",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 0,
        filterClass: filters.Blur,
        valueKey: "blur",
        transform: (value: number) => value / 100,
    },
    {
        key: "hue",
        label: "Hue",
        min: -180,
        max: 180,
        step: 1,
        defaultValue: 0,
        filterClass: filters.HueRotation,
        valueKey: "rotation",
        transform: (value: number) => value * (Math.PI / 180),
        suffix: "°",
    },
];

// Default values object
const DEFAULT_VALUES: Record<string, number> = FILTER_CONFIGS.reduce((acc, config) => {
    acc[config.key] = config.defaultValue;
    return acc;
}, {} as Record<string, number>);

export function AdjustControls() {
    const [filterValues, setFilterValues] = useState(DEFAULT_VALUES);
    const [isApplying, setIsApplying] = useState(false);
    const { canvasEditor } = useCanvas();

    const getActiveImage = (): FabricImage | null => {
        if (!canvasEditor) return null;
        const activeObject = canvasEditor.getActiveObject();
        if (activeObject && activeObject.type === "image" && activeObject instanceof FabricImage) return activeObject;
        const objects = canvasEditor.getObjects();
        return objects.find((obj) => obj instanceof FabricImage) ?? null;
    };

    const applyFilters = async (newValues: Record<string, number>) => {
        const imageObject = getActiveImage();
        if (!(imageObject instanceof FabricImage)) {
            return;
        }
        if (!imageObject || isApplying) return;
        setIsApplying(true);
        try {
            const filtersToApply: any[] = [];

            FILTER_CONFIGS.forEach((config) => {
                const value = newValues[config.key];

                if (value !== config.defaultValue) {
                    filtersToApply.push(
                        new config.filterClass({
                            [config.valueKey]: config.transform(value),
                        })
                    );
                }
            });

            imageObject.filters = filtersToApply;

            await new Promise<void>((resolve) => {
                imageObject.applyFilters();
                canvasEditor?.requestRenderAll();
                setTimeout(resolve, 50);
            });
        } catch (error) {
            console.error("Error applying filters:", error);
        } finally {
            setIsApplying(false);
        }
    };

    const handleValueChange = (filterKey: string, value: number[]) => {
        const newValues = {
            ...filterValues,
            [filterKey]: Array.isArray(value) ? value[0] : value,
        };
        setFilterValues(newValues);
        applyFilters(newValues);
    };

    const resetFilters = () => {
        setFilterValues(DEFAULT_VALUES);
        applyFilters(DEFAULT_VALUES);
    };

    const extractFilterValues = (imageObject: FabricImage) => {
        if (!imageObject?.filters?.length) return DEFAULT_VALUES;

        const extractedValues = { ...DEFAULT_VALUES };

        imageObject.filters.forEach((filter) => {
            const config = FILTER_CONFIGS.find(
                (c) => c.filterClass.name === filter.constructor.name
            );
            if (config) {
                const filterValue = (filter as Record<string, any>)[config.valueKey];
                if (config.key === "hue") {
                    extractedValues[config.key] = Math.round(
                        filterValue * (180 / Math.PI)
                    );
                } else {
                    extractedValues[config.key] = Math.round(filterValue * 100);
                }
            }
        });

        return extractedValues;
    };

    useEffect(() => {
        const imageObject = getActiveImage();
        if (imageObject?.filters) {
            const existingValues = extractFilterValues(imageObject);
            setFilterValues(existingValues);
        }
    }, [canvasEditor]);

    if (!canvasEditor) {
        return (
            <div className="p-4">
                <p className="text-white/70 text-sm">
                    Load an image to start adjusting
                </p>
            </div>
        );
    }

    const activeImage = getActiveImage();
    if (!activeImage) {
        return (
            <div className="p-4">
                <p className="text-white/70 text-sm">
                    Select an image to adjust filters
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Reset Button */}
            <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium text-white">Image Adjustments</h3>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="text-white/70 hover:text-white"
                >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                </Button>
            </div>

            {/* Filter Controls */}
            {FILTER_CONFIGS.map((config) => (
                <div key={config.key} className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm text-white">{config.label}</label>
                        <span className="text-xs text-white/70">
                            {filterValues[config.key]}
                            {config.suffix || ""}
                        </span>
                    </div>
                    <Slider
                        value={[filterValues[config.key]]}
                        onValueChange={(value) => handleValueChange(config.key, value)}
                        min={config.min}
                        max={config.max}
                        step={config.step}
                        className="w-full"
                    />
                </div>
            ))}

            {/* Info */}
            <div className="mt-6 p-3 bg-slate-700/50 rounded-lg">
                <p className="text-xs text-white/70">
                    Adjustments are applied in real-time. Use the Reset button to restore
                    original values.
                </p>
            </div>

            {/* Processing Indicator */}
            {isApplying && (
                <div className="flex items-center justify-center py-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
                    <span className="ml-2 text-xs text-white/70">
                        Applying filters...
                    </span>
                </div>
            )}
        </div>
    );
}