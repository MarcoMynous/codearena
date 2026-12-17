import React from "react";

const TRACKS = [
  {
    badge: "FREE TRACK",
    badgeClass: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    title: "01. Autonomous Movement",
    body: "Grid coordinates, wall avoidance, deterministic state machines, and energy economy. Capstone: defeat Wanderer across 3 seeds.",
    missions: "5 Missions",
    level: "Beginner",
  },
  {
    badge: "PRO TRACK",
    badgeClass: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
    title: "02. Pathfinding & Search",
    body: "Implement BFS, Dijkstra, A* heuristics, and Flood Fill territory scoring. Capstone: beat Greedy Collector by 20+ tiles.",
    missions: "5 Missions",
    level: "Intermediate",
  },
  {
    badge: "PRO TRACK",
    badgeClass: "bg-[#EFECE6] text-[#111111] border-[#E5E5E0]",
    title: "03. Adversarial & Multi-Agent AI",
    body: "Voronoi territory partitioning, opponent prediction, Minimax search, and 3v3 squad role coordination.",
    missions: "5 Missions",
    level: "Advanced",
  },
];

export function CoursesPreview() {
  return (
    <section id="courses" className="py-12">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="font-mono text-[11.5px] font-semibold uppercase tracking-widest text-[#F97316]">
          Interactive Skill Tracks
        </div>
        <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-[#111111] sm:text-[34px]">
          Learn real algorithms by watching your bot win.
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TRACKS.map((track) => (
            <div
              key={track.title}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6"
            >
              <div>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${track.badgeClass}`}
                >
                  {track.badge}
                </span>
                <h3 className="mt-3 font-display text-[19px] font-bold text-[#111111]">
                  {track.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#3F3F46]">
                  {track.body}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#EFECE6] pt-3 font-mono text-[11.5px] text-[#71717A]">
                <span>{track.missions}</span>
                <span>{track.level}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
