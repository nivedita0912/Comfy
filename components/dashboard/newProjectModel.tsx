"use client";
import { error } from "console";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Upload, Sparkles, X, ImageIcon, Loader2, AlertCircleIcon } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Alert, AlertTitle, AlertDescription } from "../ui/alert";
import { useRouter } from "next/navigation";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SelectedFile {
  file: File;
  previewUrl: string;
}

export default function NewProjectModel({ isOpen, onClose }: NewProjectModalProps) {
  const [selected, setSelected] = useState<SelectedFile | null>(null);
  const [projectTitle, setProjectTitle] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [imageCreated, setImageCreated] = useState(false);
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    console.log(file);
    if (!file) return;
    setSelected({
      file,
      previewUrl: URL.createObjectURL(file),
    });
    setProjectTitle(file.name.replace(/\.[^/.]+$/, "") || "Untitled Project");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const handleClose = (): void => {
    setSelected(null);
    setProjectTitle("");
    setIsUploading(false);
    onClose();
  };

  const handleCreate = async (): Promise<void> => {
    if (!selected || !projectTitle.trim()) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selected.file);
      formData.append("title", projectTitle.trim());

      const response = await fetch("/api/project", {
        method: "post",
        body: formData,
        credentials: "include"
      })
      const data = await response.json();
      if (!data.success) {
        setError(data.error || "Failed to upload image");
        // throw new Error(data.error || "Failed to upload the image..")
      }
      console.log("data : ", data)
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
      setImageCreated(true);
    }
  };

  useEffect(()=>{},[])
  const handleRemoveFile = (): void => {
    setSelected(null);
     onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && handleClose()}>
        <DialogContent className="max-w-2xl bg-slate-800 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white">
              Create new project
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {!selected ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${isDragActive
                  ? "border-cyan-400 bg-cyan-400/5"
                  : "border-white/20 hover:border-white/40"
                  }`}
              >
                <input {...getInputProps()} />
                <Upload className="h-12 w-12 text-white/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  {isDragActive ? "Drop your image here" : "Upload an image"}
                </h3>
                <p className="text-white/50 mb-1">
                  Drag and drop your image, or click to browse
                </p>
                <p className="text-sm text-white/30">
                  Supports PNG, JPG, WEBP up to 20MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={selected.previewUrl}
                    alt="Preview"
                    className="w-full h-64 object-cover rounded-xl border border-white/10"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRemoveFile}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title" className="text-white">
                    Project title
                  </Label>
                  <Input
                    id="title"
                    value={projectTitle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setProjectTitle(e.target.value)
                    }
                    placeholder="Enter project name..."
                    className="bg-slate-700 border-white/20 text-white placeholder-white/40 focus:border-cyan-400"
                  />
                </div>

                <div className="bg-slate-700/50 rounded-lg p-4 flex items-center gap-3">
                  <ImageIcon className="h-5 w-5 text-cyan-400 shrink-0" />
                  <div>
                    <p className="text-white font-medium text-sm">
                      {selected.file.name}
                    </p>
                    <p className="text-white/50 text-xs">
                      {(selected.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-3">
            <Button
              variant="ghost"
              onClick={handleClose}
              disabled={isUploading}
              className="text-white/70 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!selected || !projectTitle.trim() || isUploading}
              variant="primary"
              className="gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Create project
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {
        error &&
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Upload Failed</AlertTitle>
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      }
    </>
  );
}