import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ExternalLink,
  Globe,
  HandHeart,
  HeartPulse,
  Leaf,
  Scale,
} from "lucide-react";
import { freelanceProjects } from "../constants";
import { fadeIn, textVariant } from "../utils/motion";
import TiltWrapper from "./TiltWrapper";

const iconMap = {
  leaf: Leaf,
  health: HeartPulse,
  charity: HandHeart,
  scale: Scale,
};

const FreelanceCard = ({
  index,
  name,
  category,
  icon,
  accent,
  iconColor,
  domain,
  description,
  tags,
  live_link,
}) => {
  const Icon = iconMap[icon] || Globe;

  return (
    <motion.div
      variants={fadeIn("up", "spring", index * 0.2, 0.75)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      style={{ perspective: "1000px" }}
      className="h-full"
    >
      <TiltWrapper className="w-full h-full">
        <div className="bg-surface/80 border border-gray-800 hover:border-brand/50 transition-colors rounded-2xl p-6 h-full flex flex-col relative overflow-hidden group backdrop-blur-md shadow-xl">
          {/* Subtle Hover Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-brand/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          {/* Visual Header Banner */}
          <div
            className={`relative w-full h-36 rounded-xl border border-gray-800/80 bg-black/50 bg-gradient-to-br ${accent} p-4 flex flex-col justify-between overflow-hidden mb-6`}
            style={{ transform: "translateZ(35px)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand bg-brand/15 border border-brand/30 px-3 py-1 rounded-full">
                {category}
              </span>

              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div
                className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${iconColor}`}
              >
                <Icon size={24} />
              </div>

              <a
                href={live_link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${name} live site`}
                className="inline-flex items-center gap-1.5 text-[12px] text-gray-300 hover:text-white bg-black/50 border border-gray-700/70 hover:border-brand/50 px-3 py-1.5 rounded-lg transition-colors max-w-[75%] hover-target"
              >
                <Globe size={13} className="shrink-0 text-brand" />
                <span className="truncate">{domain}</span>
                <ExternalLink size={12} className="shrink-0 opacity-75" />
              </a>
            </div>
          </div>

          {/* Content */}
          <div className="relative z-10 flex-1 flex flex-col" style={{ transform: "translateZ(25px)" }}>
            <h3 className="text-white font-bold text-[22px] leading-snug group-hover:text-brand transition-colors">
              {name}
            </h3>
            <p className="mt-3 text-gray-400 text-[14px] leading-relaxed">
              {description}
            </p>

            {/* Tags */}
            <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1.5">
              {tags.map((tag) => (
                <span
                  key={`${name}-${tag.name}`}
                  className={`text-[13px] font-medium ${tag.color}`}
                >
                  #{tag.name}
                </span>
              ))}
            </div>

            {/* Footer Action */}
            <div className="mt-auto pt-6">
              <div className="pt-4 border-t border-gray-800/80">
                <a
                  href={live_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-brand/10 border border-brand/30 text-brand font-semibold text-sm hover:bg-brand hover:text-white transition-all group/btn hover-target"
                >
                  <span>Visit Live Site</span>
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </TiltWrapper>
    </motion.div>
  );
};

const Freelance = () => {
  return (
    <section
      id="freelance"
      className="max-w-7xl mx-auto px-6 lg:px-12 py-20 relative z-10"
    >
      <motion.div
        variants={textVariant()}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
      >
        <p className="sm:text-[18px] text-[14px] text-gray-400 uppercase tracking-wider">
          Client Work
        </p>
        <h2 className="text-white font-black md:text-[60px] sm:text-[50px] xs:text-[40px] text-[30px]">
          Freelance.
        </h2>
      </motion.div>

      <motion.p
        variants={fadeIn("", "", 0.1, 1)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        className="mt-3 text-gray-300 text-[17px] max-w-3xl leading-[30px]"
      >
        Real-world websites and platforms delivered for clients across
        sustainability, healthcare, social impact, and intellectual property
        consulting.
      </motion.p>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {freelanceProjects.map((project, index) => (
          <FreelanceCard
            key={`freelance-${project.domain}`}
            index={index}
            {...project}
          />
        ))}
      </div>
    </section>
  );
};

export default Freelance;
