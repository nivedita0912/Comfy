"use client";
import { useRouter } from "next/navigation";
import ProjectCard from "./projectCard";
import { useState } from "react";
interface IProject {
  _id: string;
  title: string;
  thumbnailUrl?: string;
  updatedAt: number;
  width: number;
  height: number;
}

interface ProjectGridProps {
  projects: IProject[];
}

export function ProjectGrid({ projects: initialProjects }: ProjectGridProps) {
  const router = useRouter();

  const [projects, setProjects] = useState<IProject[]>(initialProjects);

  const handleEditProject = (projectId: string) => {
    router.push(`/editor/${projectId}`);
  };

  const handleDeleteProject = (deletedId: string) => {
    setProjects((prev) => prev.filter((p) => p._id !== deletedId));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {projects.map((project) => (
        <ProjectCard
          key={project._id}
          project={project}
          onEdit={() => handleEditProject(project._id)}
          onDelete={handleDeleteProject}
        />
      ))}
    </div>
  );
}
