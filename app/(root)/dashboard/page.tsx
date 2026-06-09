"use client";
import { ProjectGrid } from "@/components/dashboard/projectGrid";
import { Button } from "@/components/ui/button";
import { Plus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Image } from "lucide-react";
import { useAuth } from "@/hooks/useContext";
import NewProjectModel from "@/components/dashboard/newProjectModel";

interface IProject {
   _id: string;
   title: string;
   thumbnailUrl?: string;
   updatedAt: number;
   width: number;
   height: number;
}

export default function Dashboard() {
   const [showNewProjectModel, setShowNewProjectModel] = useState(false);
   const [Projects, setProjects] = useState<IProject[]>([]);
   const [isLoading, setLodaing] = useState<boolean>(true);
   const { userDetails } = useAuth();
   const Route = useRouter();
   useEffect(() => {
      async function getProjects() {
         try {
            const response = await fetch("api/project", {
               method: "GET",
               credentials: "include",
               headers: {
                  "Content-Type": "application/json",
               },
            });

            const data = await response.json();
            setProjects(data.projects || []);
            console.log(data.projects)
         } catch (error) {
            console.error(error);
         } finally {
            setLodaing(false);
         }
      }

      getProjects();
   }, []);
   useEffect(() => {
      const timer = setTimeout(() => {
         if (!userDetails) {
            Route.push("/#Login");
         }
      }, 5000);

      return () => clearTimeout(timer);
   }, []);

   return (
      <div className="min-h-screen pt-32 pb-16">
         <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h1 className="text-4xl font-bold text-white mb-2">
                     Your Projects
                  </h1>
                  <p className="text-white/70">
                     Create and manage your AI-powered image designs
                  </p>
               </div>
               <Button
                  onClick={() => setShowNewProjectModel(true)}
                  variant="primary"
                  size="lg"
                  className="gap-2"
               >
                  <Plus className="h-5 w-5" />
                  New Project
               </Button>
            </div>

            {isLoading ? (
               <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
               </div>
            ) : Projects && Projects.length > 0 ? (
               <ProjectGrid projects={Projects} />
            ) : (
               <EmptyState onCreateProject={() => setShowNewProjectModel(true)} />
            )}

            <NewProjectModel
               isOpen={showNewProjectModel}
               onClose={() => setShowNewProjectModel(false)}
            />
         </div>
      </div>
   );
}

// Fix: destructure props properly
function EmptyState({ onCreateProject }: { onCreateProject: () => void }) {
   return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
         <div className="w-24 h-24 rounded-full bg-linear-to-r from-blue-500/20 to-purple-600/20 flex items-center justify-center mb-6">
            <Image className="h-12 w-12 text-cyan-400" />
         </div>

         <h3 className="text-2xl font-semibold text-white mb-3">
            Create Your First Project
         </h3>

         <p className="text-white/70 mb-8 max-w-md">
            Upload an image to start editing with our powerful AI tools, or create a
            blank canvas to design from scratch.
         </p>

         <Button
            onClick={onCreateProject}
            variant="primary"
            size="lg"
            className="gap-2"
         >
            <Sparkles className="h-5 w-5" />
            Start Creating
         </Button>
      </div>
   );
}