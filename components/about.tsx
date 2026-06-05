 "use client";

import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Hero Section */}
      <div className="relative h-[400px] overflow-hidden">
        <Image
          src="/about.png"
          alt="About Comfy"
          fill
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <h1 className="mb-3 text-5xl font-bold">About Comfy</h1>
          <p className="max-w-xl text-white/70">
            Creating a modern workspace where ideas become reality.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          
          {/* Creator Card */}
          <div
            className="rounded-3xl p-8"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
            }}
          >
            <h2 className="mb-4 text-2xl font-semibold text-cyan-400">
              Creator
            </h2>

            <p className="mb-4 text-white/80">
              Hi, I'm <span className="font-semibold">Nivedita Thapliyal</span>,
              the creator of Comfy. This platform was built with a vision to
              simplify creativity, project management, and collaboration through
              a clean and intuitive user experience.
            </p>

            <p className="text-white/60">
              My focus is on building tools that empower creators to work
              efficiently while maintaining a beautiful and enjoyable workflow.
            </p>
          </div>

          {/* App Card */}
          <div
            className="rounded-3xl p-8"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
            }}
          >
            <h2 className="mb-4 text-2xl font-semibold text-cyan-400">
              About The App
            </h2>

            <p className="mb-4 text-white/80">
              Comfy is a modern creative workspace designed to help users
              organize projects, collaborate seamlessly, and bring ideas to
              life.
            </p>

            <p className="text-white/60">
              With a focus on simplicity, performance, and user experience,
              Comfy provides the tools needed to manage creative workflows
              efficiently and stay productive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
