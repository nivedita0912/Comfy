import { Edit, Trash2Icon, InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface IProject {
    _id: string;
    title: string;
    thumbnailUrl?: string;
    updatedAt: number;
    width: number;
    height: number;
}

interface ProjectCardProps {
    project: IProject;
    onEdit: () => void;
    onDelete?: (id: string) => void; 
}

export default function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
    const [deleted, setDeleted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const lastUpdated = formatDistanceToNow(new Date(project.updatedAt), {
        addSuffix: true,
    });

    const handleDelete = async () => {
        try {
            const response = await fetch("/api/project", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ projectId: project._id }),
            });

            const data = await response.json(); 
            if (data.success) {
                setDeleted(true);
                onDelete?.(project._id); 
            } else {
                setError(data.message || "Failed to delete project.");
            }
        } catch (err) {
            console.error(err);
            setError("Something went wrong.");
        }
    };

    if (deleted) return null; // remove card from UI after deletion

    return (
        <Card className="py-0 group relative bg-slate-800/50 overflow-hidden hover:border-white/20 transition-all hover:transform hover:scale-[1.02]">
            {/* Thumbnail */}
            <div className="aspect-video bg-slate-700 relative overflow-hidden">
                {project.thumbnailUrl && (
                    <img
                        src={project.thumbnailUrl}
                        alt={project.title}
                        className="w-full h-full object-cover"
                    />
                )}

                {/* Hover Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button variant="ghost" size="sm" onClick={onEdit} className="gap-2">
                        <Edit className="h-4 w-4" />
                        Edit
                    </Button>

                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="gap-2">
                                <Trash2Icon className="h-4 w-4" />
                                Delete
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Delete project?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will permanently delete <strong>{project.title}</strong>. This action cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>

            {/* Error message */}
            {error && (
                <p className="text-red-400 text-xs px-4 pt-2">{error}</p>
            )}

         
            <CardContent className="pb-6">
                <h3 className="font-semibold text-white mb-1 truncate">
                    {project.title}
                </h3>
                <div className="flex items-center justify-between text-sm text-white/70">
                    <span>Updated {lastUpdated}</span>
                    <Badge
                        variant="secondary"
                        className="text-xs bg-slate-700 text-white/70"
                    >
                        {project.width} × {project.height}
                    </Badge>
                </div>
            </CardContent>
        </Card>
    );
}