"use client";

import {useEffect,useState} from "react";
import { toast } from "sonner";

export interface IProject {
   _id: string;
   title: string;
   originalImagUrl?: string;
   CurrentImagUrl?: string;
   thumbnail?: string;
   width: number;
   height: number;
   canvasState?: string;
   createdAt: number;
   updatedAt: number;
}
export function useDashboard() {
   const [projects,setProjects] = useState<IProject[]>([]);
   const [isLoading,setIsLoading] = useState(true);

   const [error,setError] = useState<string | null>(null);

   async function getProjects() {
      try {
         setIsLoading(true);
         setError(null);
         const response = await fetch("/api/projects",
               {
                  method: "GET",
               }
            );
         const data = await response.json();
         if (!data.success) {
            throw new Error(
               data.message
            );
         }
         setProjects(
            data.project
         );
      } catch (err) {
         const message = err instanceof Error ? err.message : "Something went wrong";
         setError(message);
         toast.error(message);
      } finally {
         setIsLoading(false);
      }
   }
   async function deleteProject(
      projectId: string
   ) {

      try {

         const response =
            await fetch(

               "/projects",

               {
                  method:
                     "DELETE",

                  headers: {
                     "Content-Type":
                        "application/json",
                  },

                  body:
                     JSON.stringify({

                        projectId,
                     }),
               }
            );

         const data =
            await response.json();

         if (!data.success) {

            throw new Error(
               data.message
            );
         }

         // REMOVE FROM UI

         setProjects((prev) =>

            prev.filter(

               (project) =>

                  project._id
                  !== projectId
            )
         );

         toast.success(
            "Project deleted"
         );

      } catch (err) {

         const message =

            err instanceof Error

               ? err.message

               : "Delete failed";

         toast.error(message);
      }
   }

   // ======================
   // CREATE PROJECT
   // ======================

   async function createProject(

      body: Partial<IProject>

   ) {

      try {

         const response =
            await fetch(

               "/projects",

               {
                  method: "POST",

                  headers: {
                     "Content-Type":
                        "application/json",
                  },

                  body:
                     JSON.stringify(body),
               }
            );

         const data =
            await response.json();

         if (!data.success) {

            throw new Error(
               data.message
            );
         }

         setProjects((prev) => [

            data.project,

            ...prev,
         ]);

         toast.success(
            "Project created"
         );

         return data.project;

      } catch (err) {

         const message =

            err instanceof Error

               ? err.message

               : "Create failed";

         toast.error(message);

         throw err;
      }
   }

   // ======================
   // UPDATE PROJECT
   // ======================

   async function updateProject(

      projectId: string,

      body: Partial<IProject>

   ) {

      try {

         const response =
            await fetch(

               "/projects",

               {
                  method: "PATCH",

                  headers: {
                     "Content-Type":
                        "application/json",
                  },

                  body:
                     JSON.stringify({

                        projectId,

                        ...body,
                     }),
               }
            );

         const data =
            await response.json();

         if (!data.success) {

            throw new Error(
               data.message
            );
         }

         // UPDATE UI STATE

         setProjects((prev) =>

            prev.map((project) =>

               project._id === projectId

                  ? data.updatedProject

                  : project
            )
         );
         toast.success("Project updated");
         return data.updatedProject;
      } catch (err) {
         const message = err instanceof Error? err.message: "Update failed";
         toast.error(message);
         throw err;
      }
   }
   useEffect(() => {
      getProjects();
   }, []);
   return {
      projects,
      setProjects,
      isLoading,
      error,
      getProjects,
      deleteProject,
      createProject,
      updateProject,
   };
}