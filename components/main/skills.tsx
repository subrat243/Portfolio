"use client";

import { motion } from "framer-motion";
import { SkillText } from "@/components/sub/skill-text";
import { SKILLS_CATEGORIES } from "@/constants";
import { SkillsCube } from "@/components/ui/skills-cube";

export const Skills = () => {
  const leftCategories = [
    { category: SKILLS_CATEGORIES[0], idx: 0 },
    { category: SKILLS_CATEGORIES[2], idx: 2 },
  ].filter((entry) => entry.category);

  const rightCategories = [
    { category: SKILLS_CATEGORIES[1], idx: 1 },
    { category: SKILLS_CATEGORIES[3], idx: 3 },
  ].filter((entry) => entry.category);

  const renderCategoryCard = (
    category: (typeof SKILLS_CATEGORIES)[number],
    idx: number,
  ) => (
    <motion.div
      key={category.title}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: idx * 0.06 }}
      className="relative overflow-hidden rounded-2xl bg-white/95 border border-[#9BA4B5]/35 p-5 md:p-6 shadow-[0_10px_30px_rgba(33,42,62,0.06)] hover:border-[#212A3E]/45 hover:shadow-[0_18px_40px_rgba(33,42,62,0.12)] transition-[box-shadow,border-color] duration-300"
    >
      <h3 className="text-lg md:text-xl font-bold text-[#212A3E] mb-4">
        {category.title}
      </h3>

      <div className="flex flex-wrap gap-2">
        {category.items.map((skill) => (
          <span
            key={skill}
            className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#F1F6F9] text-[#212A3E] border border-[#9BA4B5]/35 hover:bg-[#212A3E] hover:text-[#F1F6F9] hover:border-[#212A3E] transition-colors duration-200"
          >
            {skill}
          </span>
        ))}
      </div>
    </motion.div>
  );

  return (
    <section
      id="skills"
      className="relative w-full py-20 px-6 lg:px-10 min-h-screen bg-transparent flex flex-col justify-center"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <SkillText />

        {/* Skill Cards Surrounding Centered Isometric Cube */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Cards */}
          <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
            {leftCategories.map(({ category, idx }) =>
              renderCategoryCard(category, idx),
            )}
          </div>

          {/* Center Isometric Hollow Cube */}
          <div className="lg:col-span-4 flex items-center justify-center order-1 lg:order-2">
            <SkillsCube intervalMs={2800} />
          </div>

          {/* Right Cards */}
          <div className="lg:col-span-4 flex flex-col gap-6 order-3">
            {rightCategories.map(({ category, idx }) =>
              renderCategoryCard(category, idx),
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
