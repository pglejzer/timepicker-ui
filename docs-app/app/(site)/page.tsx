import { Features } from "@/components/home/features";
import { Frameworks } from "@/components/home/frameworks";
import { Hero } from "@/components/home/hero";
import { Modes } from "@/components/home/modes";
import { Parts } from "@/components/home/parts";
import { Plugins } from "@/components/home/plugins";
import { Project } from "@/components/home/project";
import { Themes } from "@/components/home/themes";

export default function HomePage() {
  return (
    <main id="main-content">
      <Hero />
      <Parts />
      <Modes />
      <Themes />
      <Features />
      <Plugins />
      <Frameworks />
      <Project />
    </main>
  );
}
