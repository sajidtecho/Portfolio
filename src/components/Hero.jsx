import React, { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import workspaceFallback from "../assets/workspace-fallback.webp";

const WorkspaceCanvas = lazy(() => import("./canvas/workspace/WorkspaceCanvas"));

const Hero = () => {
  return (
    <section id="hero" className="relative w-full min-h-svh md:h-svh md:min-h-[600px] mx-auto overflow-hidden">
      <div className="relative md:h-full max-w-7xl mx-auto px-6 lg:px-12 pt-28 pb-10 md:pt-20 md:pb-24 flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-4 z-10">
        <div className="flex flex-col justify-center md:w-1/2 relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-white text-4xl lg:text-7xl font-bold leading-tight">
              Hi, I'm <span className="text-brand">Sajid Ahmad</span>
            </h1>
            <h2 className="text-gray-300 text-2xl lg:text-[1.7rem] font-semibold mt-3">
              Computer Science Student <span className="text-surface font-light mx-2">|</span> AI/ML Engineer
            </h2>
            <p className="mt-4 text-gray-400 text-lg lg:text-xl max-w-xl font-light">
              Skilled in AI/ML, data analytics, and scalable systems development. Passionate about applying machine learning to solve real-world fintech and security challenges.
            </p>

            <div className="mt-8 flex gap-4 relative z-30">
              <a href="#projects" className="py-3 px-8 rounded-full bg-brand text-white font-medium hover:bg-brand/80 transition-all hover:scale-105 shadow-[0_0_20px_rgba(168,85,247,0.4)] hover-target">
                View Projects
              </a>
              <a href="#contact" className="py-3 px-8 rounded-full bg-surface border border-gray-600 text-white font-medium hover:bg-gray-800 transition-all hover:scale-105 hover-target">
                Contact Me
              </a>
            </div>
          </motion.div>
        </div>
        
        {/* 3D developer workspace */}
        <div className="relative w-full h-[92vw] max-h-[480px] md:w-1/2 md:h-full md:max-h-[680px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(99,82,200,0.2),rgba(59,90,190,0.07)_60%,transparent)]"
          />
          <Suspense fallback={null}>
            <WorkspaceCanvas fallback={workspaceFallback} />
          </Suspense>
        </div>
      </div>

      <div className="absolute bottom-6 w-full hidden md:flex justify-center items-center z-10">
        <a href="#about" className="hover-target">
          <div className="w-[35px] h-[64px] rounded-3xl border-4 border-gray-400 flex justify-center items-start p-2">
            <motion.div
              animate={{
                y: [0, 24, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
              }}
              className="w-3 h-3 rounded-full bg-gray-400 mb-1"
            />
          </div>
        </a>
      </div>
    </section>
  );
};

export default Hero;
