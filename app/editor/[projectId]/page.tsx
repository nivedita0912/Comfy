"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Monitor } from "lucide-react";
import { EditorTopBar } from "@/components/editor/topbar";
import CanvasEditor from "@/components/editor/canvas";
import { IProject } from "@/hooks/useDashboard";
import RingLoader from "react-spinners/RingLoader";
import { CanvasContext } from "@/context/context";
import { Canvas } from "fabric";
import { EditorSidebar } from "@/components/editor/sidebar";
import { useAuth } from "@/hooks/useContext";

type ActiveTool =
  | "resize"
  | "select"
  | "draw"
  | "text"
  | "image"
  | "shapes"
  | "eraser"
  | string;

export default function EditorPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [canvasEditor, setCanvasEditor] = useState<Canvas | null>(null);
  const [processingMessage, setProcessingMessage] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ActiveTool>("resize");
  const [error, setError] = useState<string>("");
  const [project, setProject] = useState<IProject>();
  const { userDetails } = useAuth();
  const Route = useRouter();
  useEffect(() => {
    async function getResponse() {
      try {
        const res = await fetch(`/api/project/?projectId=${projectId}`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (!data.success) {
          const text = await res.text();
          throw new Error(`Server error ${res.status}: ${text.slice(0, 100)}`);
        }
        if (!data.project) {
          setError(data.message || "Project not found");
        } else {
          console.log(data.project);
          setProject(data.project);
        }
      } catch (err) {
        console.error("Failed to load project:", err);
        setError("Failed to load project. Please try again.");
      } finally {
        // ✅ Always stop loading, even on error — was missing on error path
        setIsLoading(false);
      }
    }

    if (projectId) getResponse();
  }, [projectId]); // ✅ projectId added to deps — was []
  if (!userDetails) {
    Route.push("/");
    return null;
  }
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="text-white/70">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">
            Project Not Found
          </h1>
          <p className="text-white/70">
            The project you&apos;re looking for doesn&apos;t exist or you
            don&apos;t have access to it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <CanvasContext.Provider
      value={{
        canvasEditor,
        setCanvasEditor,
        activeTool,
        onToolChange: setActiveTool,
        processingMessage,
        setProcessingMessage,
      }}
    >
      {/* Mobile Message */}
      <div className="lg:hidden min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <Monitor className="h-16 w-16 text-cyan-400 mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-white mb-4">
            Desktop Required
          </h1>
          <p className="text-white/70 text-lg mb-2">
            This editor is only usable on desktop.
          </p>
          <p className="text-white/50 text-sm">
            Please use a larger screen to access the full editing experience.
          </p>
        </div>
      </div>

      {/* Desktop Editor */}
      <div className="hidden lg:block min-h-screen bg-slate-900">
        <div className="flex flex-col h-screen">
          {processingMessage && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center">
              <div className="rounded-lg p-6 flex flex-col items-center gap-4">
                <RingLoader color="#fff" />
                <div className="text-center">
                  <p className="text-white font-medium">{processingMessage}</p>
                  <p className="text-white/70 text-sm mt-1">
                    Please wait, do not switch tabs or navigate away
                  </p>
                </div>
              </div>
            </div>
          )}

          {!isLoading && <>
            < EditorTopBar project={project} />

            <div className="flex flex-1 overflow-hidden">
              <EditorSidebar project={project} />

              <div className="flex-1 bg-slate-800">
                <CanvasEditor project={project} />
              </div>
            </div></>}
        </div>
      </div>
    </CanvasContext.Provider>
  );
}