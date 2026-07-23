import { NextSkillsAssist } from "../components/NextSkillsAssist";

export function AssistPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 md:px-8 md:py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-leaf-deep">
        Assist
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        What should I learn next?
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        Tell LinuxDive what you already know. It inspects the pathway catalog and
        recommends the next skills from that data—not a generated curriculum.
      </p>

      <div className="mt-10">
        <NextSkillsAssist />
      </div>
    </main>
  );
}
