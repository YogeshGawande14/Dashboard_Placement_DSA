import type { Project } from "@/data/projects-seed";
const BUILDS: Project[] = [
  {
    id: "suggested-tixify",
    name: "Tixify / ShowTimeX",
    tagline: "Movie ticket booking",
    status: "Planning",
    stack: ["Java", "Spring Boot", "React"],
    repoUrl: "",
    tasks: [],
  },
  {
    id: "suggested-shetbandhu",
    name: "ShetBandhu",
    tagline: "AgriTech platform",
    status: "Planning",
    stack: ["Java", "Spring Boot", "React"],
    repoUrl: "",
    tasks: [],
  },
  {
    id: "suggested-orbit",
    name: "Orbit",
    tagline: "",
    status: "Planning",
    stack: [],
    repoUrl: "",
    tasks: [],
  },
  {
    id: "suggested-garage",
    name: "Garage Management System",
    tagline: "",
    status: "Planning",
    stack: [],
    repoUrl: "",
    tasks: [],
  },
];
const normalize = (name: string) => name.toLowerCase().replaceAll(/[^a-z0-9]/g, "");
export function suggestedProjects(projects: Project[]) {
  return BUILDS.filter(
    (b) =>
      !projects.some((p) => {
        const n = normalize(p.name);
        if (b.id === "suggested-tixify") return n.includes("tixify") || n.includes("showtimex");
        if (b.id === "suggested-shetbandhu") return n === "shetbandhu" || n === "shetibandhu";
        return n === normalize(b.name);
      }),
  );
}
