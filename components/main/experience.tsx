"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { BriefcaseIcon, CalendarIcon } from "@heroicons/react/24/outline";

import { EXPERIENCES } from "@/constants";
import VariableProximity from "@/components/ui/variable-proximity";

export const Experience = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section
      id="experience"
      className="relative flex flex-col items-center justify-center py-20 px-8 lg:px-10 min-h-screen overflow-hidden bg-transparent w-full"
    >
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center justify-center mb-12 pointer-events-auto"
        >
          <div className="Welcome-box py-[8px] px-[7px] border border-[#9BA4B5]/40 opacity-90 inline-flex items-center mb-3 mx-auto">
            <h2 className="Welcome-text text-[13px] px-2">
              Hands-On Journey
            </h2>
          </div>

          <div
            className="w-full"
            ref={containerRef}
            style={{ position: "relative" }}
          >
            <VariableProximity
              label="Experience"
              className="text-4xl md:text-5xl font-bold text-[#212A3E] text-center justify-center [font-optical-sizing:auto] block w-full"
              fromFontVariationSettings="'wght' 400, 'opsz' 9"
              toFontVariationSettings="'wght' 1000, 'opsz' 40"
              containerRef={containerRef}
              radius={100}
              falloff="linear"
            />
          </div>

          <p className="text-[#394867] text-lg mt-4 max-w-2xl mx-auto text-center">
            Practical experience in network security, vulnerability assessment,
            and web application penetration testing.
          </p>
        </motion.div>

        {/* Timeline Cards */}
        <div className="relative pl-6 md:pl-8 border-l-2 border-[#9BA4B5]/35 flex flex-col gap-8">
          {EXPERIENCES.map((exp, index) => (
            <motion.div
              key={`${exp.company}-${exp.role}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              className="relative"
            >
              {/* Timeline Dot */}
              <span
                aria-hidden="true"
                className="absolute -left-[31px] md:-left-[39px] top-7 w-3.5 h-3.5 rounded-full bg-[#212A3E] ring-4 ring-[#F1F6F9]"
              />

              <div className="rounded-2xl bg-white/95 border border-[#9BA4B5]/30 p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(33,42,62,0.08)] hover:border-[#212A3E]/30 transition-[box-shadow,border-color] duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#F1F6F9] border border-[#9BA4B5]/30 flex items-center justify-center text-[#212A3E] shrink-0">
                      <BriefcaseIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-bold text-[#212A3E]">
                        {exp.role}
                      </h3>
                      <p className="text-[#394867] font-semibold text-base">
                        {exp.company}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1F6F9] border border-[#9BA4B5]/30 text-[#212A3E] text-xs md:text-sm font-medium w-fit shrink-0">
                    <CalendarIcon className="w-4 h-4 text-[#394867]" />
                    {exp.period}
                  </span>
                </div>

                <ul className="space-y-2.5 text-[#394867] text-sm md:text-base leading-relaxed mb-5">
                  {exp.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#394867] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-[#9BA4B5]/20">
                  {exp.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 text-xs font-medium rounded-full bg-[#F1F6F9] text-[#212A3E] border border-[#9BA4B5]/30"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
