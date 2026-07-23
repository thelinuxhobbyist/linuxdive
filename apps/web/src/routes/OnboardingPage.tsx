import { useState } from "react";
import {
  type ExperienceLevel,
  type LinuxDistro,
  type PathwayRecommendation,
  type RoleGoal,
  type Technology,
} from "@linuxdive/shared";
import { Link } from "@tanstack/react-router";
import { DISTROS } from "../components/DistroSwitcher";
import { RecommendationCard } from "../components/RecommendationCard";
import { TechAutocomplete } from "../components/TechAutocomplete";
import { fetchRecommendations } from "../lib/api";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

const ROLE_GOALS: { id: RoleGoal; title: string; desc: string; icon: string }[] = [
  {
    id: "beginner",
    title: "Linux Novice / Hobbyist",
    desc: "Learn everyday terminal skills, home lab setup, or distro switching.",
    icon: "🌱",
  },
  {
    id: "sysadmin",
    title: "System Administrator",
    desc: "Master user management, systemd, networking, disk layout, and troubleshooting.",
    icon: "🖥️",
  },
  {
    id: "devops",
    title: "DevOps & Platform Engineer",
    desc: "Containerization with Docker, CI/CD pipelines, Bash scripting, and automation.",
    icon: "🚀",
  },
  {
    id: "cloud",
    title: "Cloud Infrastructure Specialist",
    desc: "Deploy scalable Linux servers on AWS/GCP, Kubernetes, and Terraform.",
    icon: "☁️",
  },
  {
    id: "security",
    title: "Security & Hardening",
    desc: "AppArmor, SELinux, firewalls, permission auditing, and security compliance.",
    icon: "🔒",
  },
];

export function OnboardingPage() {
  const [step, setStep] = useState<Step>(1);
  const [roleGoal, setRoleGoal] = useState<RoleGoal>("sysadmin");
  const [experience, setExperience] = useState<ExperienceLevel>("curious");
  const [terminalConfidence, setTerminalConfidence] = useState<number>(3);
  const [distro, setDistro] = useState<LinuxDistro>("ubuntu");
  const [weeklyHours, setWeeklyHours] = useState<number>(5);
  const [diagnosticAnswer, setDiagnosticAnswer] = useState<string | null>(null);

  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [knownTech, setKnownTech] = useState<Technology[]>([]);
  const [recommendations, setRecommendations] = useState<PathwayRecommendation[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const items = await fetchRecommendations({
        experience,
        interestIds: selectedInterestIds,
        technologyIds: knownTech.map((tech) => tech.id),
        roleGoal,
        terminalConfidence,
        distro,
        weeklyHours,
      });
      setRecommendations(items);
      setStep(6);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not recommend pathways");
    } finally {
      setSubmitting(false);
    }
  }

  function restart() {
    setStep(1);
    setRoleGoal("sysadmin");
    setExperience("curious");
    setTerminalConfidence(3);
    setDistro("ubuntu");
    setWeeklyHours(5);
    setDiagnosticAnswer(null);
    setSelectedInterestIds([]);
    setKnownTech([]);
    setRecommendations([]);
    setError(null);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-widest text-leaf-deep font-semibold">
          ⚡ 60-Second Skill Check
        </span>
        {step <= 5 ? (
          <span className="font-mono text-xs text-ink-soft">
            Step {step} of 5
          </span>
        ) : null}
      </div>

      <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
        {step === 6 ? "Your Tailored Pathway Blueprint" : "Customize Your Linux Roadmap"}
      </h1>
      <p className="mt-2 text-base text-ink-soft">
        {step === 6
          ? "Based on your experience, distro preference, and career target."
          : "Answer 5 quick questions to match battle-tested pathways from the LinuxDive catalog."}
      </p>

      {/* Step Indicators */}
      {step <= 5 ? (
        <div className="mt-6 grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((val) => (
            <div
              key={val}
              className={`h-2 rounded-full transition-all duration-300 ${
                step === val
                  ? "bg-leaf"
                  : step > val
                    ? "bg-leaf/40"
                    : "bg-line"
              }`}
            />
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="mt-6 text-sm text-copper font-mono" role="alert">
          {error}
        </p>
      ) : null}

      {/* Step 1: Target Role / Goal */}
      {step === 1 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-xl font-bold text-ink">
            1. What is your primary learning target or career goal?
          </h2>
          <div className="grid gap-3">
            {ROLE_GOALS.map((goal) => {
              const isSelected = roleGoal === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => setRoleGoal(goal.id)}
                  className={`flex items-start gap-4 p-4 text-left border rounded-lg transition-all ${
                    isSelected
                      ? "border-leaf bg-leaf/10 shadow-sm"
                      : "border-line bg-mist/30 hover:border-leaf/40"
                  }`}
                >
                  <span className="text-2xl">{goal.icon}</span>
                  <div>
                    <h3 className="font-semibold text-ink text-base">
                      {goal.title}
                    </h3>
                    <p className="text-sm text-ink-soft mt-0.5">{goal.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center bg-leaf px-6 py-3 text-sm font-semibold text-white transition hover:bg-leaf-deep rounded-lg"
            >
              Next: Shell Level →
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 2: Experience & Terminal Confidence */}
      {step === 2 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-xl font-bold text-ink">
            2. How confident are you inside the Linux terminal?
          </h2>

          <div className="space-y-4">
            <label className="block text-sm font-medium text-ink">
              Terminal Confidence Rating: <span className="font-bold text-leaf-deep">{terminalConfidence} / 5</span>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={terminalConfidence}
              onChange={(e) => setTerminalConfidence(Number(e.target.value))}
              className="w-full h-2 bg-line rounded-lg appearance-none cursor-pointer accent-leaf"
            />
            <div className="flex justify-between font-mono text-[11px] text-ink-soft">
              <span>1: Never used CLI</span>
              <span>3: Basic commands</span>
              <span>5: Shell wizard</span>
            </div>
          </div>

          <div className="pt-4 border-t border-line space-y-3">
            <h3 className="text-sm font-semibold text-ink">
              Quick Diagnostic: What does <code className="bg-mist px-1.5 py-0.5 rounded font-mono text-xs">chmod +x script.sh</code> do?
            </h3>
            <div className="grid gap-2 sm:grid-cols-3 font-mono text-xs">
              {[
                { id: "exec", label: "Makes script executable" },
                { id: "delete", label: "Deletes the script" },
                { id: "read", label: "Shows file contents" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDiagnosticAnswer(opt.id);
                    if (opt.id === "exec" && terminalConfidence < 3) setTerminalConfidence(3);
                  }}
                  className={`p-3 border rounded text-left transition ${
                    diagnosticAnswer === opt.id
                      ? opt.id === "exec"
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 font-semibold"
                        : "border-rose-500 bg-rose-500/10 text-rose-700"
                      : "border-line bg-mist/30 hover:border-leaf/40 text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center border border-line bg-mist px-5 py-2.5 text-sm font-medium text-ink hover:border-leaf rounded-lg"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center bg-leaf px-6 py-3 text-sm font-semibold text-white hover:bg-leaf-deep rounded-lg"
            >
              Next: Distro →
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 3: Preferred Linux Distro */}
      {step === 3 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-xl font-bold text-ink">
            3. Which Linux distribution do you plan to use?
          </h2>
          <p className="text-sm text-ink-soft">
            LinuxDive automatically adapts command syntax across all lessons to match your choice.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {DISTROS.map((item) => {
              const isSelected = distro === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDistro(item.id)}
                  className={`p-4 border rounded-lg text-left transition flex items-center gap-3 ${
                    isSelected
                      ? "border-leaf bg-leaf/10 shadow-sm"
                      : "border-line bg-mist/30 hover:border-leaf/40"
                  }`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <span className="font-semibold text-ink block text-base">
                      {item.name}
                    </span>
                    <span className="font-mono text-xs text-ink-soft">
                      Package Manager: <code className="text-leaf-deep">{item.pkgManager}</code>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center border border-line bg-mist px-5 py-2.5 text-sm font-medium text-ink hover:border-leaf rounded-lg"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center bg-leaf px-6 py-3 text-sm font-semibold text-white hover:bg-leaf-deep rounded-lg"
            >
              Next: Known Tech →
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 4: Known Tech & Interests */}
      {step === 4 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-xl font-bold text-ink">
            4. Which tools or technologies do you already know?
          </h2>
          <p className="text-sm text-ink-soft">
            Select technologies to avoid redundant lessons and jump straight to new skills.
          </p>

          <TechAutocomplete selected={knownTech} onChange={setKnownTech} />

          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center border border-line bg-mist px-5 py-2.5 text-sm font-medium text-ink hover:border-leaf rounded-lg"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="inline-flex items-center bg-leaf px-6 py-3 text-sm font-semibold text-white hover:bg-leaf-deep rounded-lg"
            >
              Next: Availability →
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 5: Study Commitment & Submission */}
      {step === 5 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-xl font-bold text-ink">
            5. How many hours per week can you dedicate to study?
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-ink">Weekly Commitment:</span>
              <span className="font-mono text-lg font-bold text-leaf-deep">{weeklyHours} hours / week</span>
            </div>
            <input
              type="range"
              min={2}
              max={25}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full h-2 bg-line rounded-lg appearance-none cursor-pointer accent-leaf"
            />
            <div className="flex justify-between font-mono text-[11px] text-ink-soft">
              <span>2 hrs (Casual)</span>
              <span>10 hrs (Part-time)</span>
              <span>25+ hrs (Bootcamp speed)</span>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center border border-line bg-mist px-5 py-2.5 text-sm font-medium text-ink hover:border-leaf rounded-lg"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submit()}
              className="inline-flex items-center bg-leaf px-6 py-3 text-sm font-semibold text-white hover:bg-leaf-deep disabled:opacity-50 rounded-lg shadow-lg"
            >
              {submitting ? "Matching Pathways..." : "Generate My Blueprint 🚀"}
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 6: Results */}
      {step === 6 ? (
        <section className="mt-8 space-y-6">
          <div className="p-4 border border-emerald-500/30 bg-emerald-500/10 rounded-lg text-emerald-800 dark:text-emerald-300 text-sm font-mono flex items-center justify-between">
            <span>✓ Customized for {distro.toUpperCase()} ({weeklyHours} hrs/wk pacing)</span>
            <button type="button" onClick={restart} className="underline hover:text-emerald-900">
              Retake Check
            </button>
          </div>

          <div className="space-y-4">
            {recommendations.length === 0 ? (
              <p className="text-sm text-ink-soft">
                No exact matches.{" "}
                <Link to="/" hash="featured" className="text-leaf-deep underline">
                  Browse catalog
                </Link>{" "}
                instead.
              </p>
            ) : (
              recommendations.map((item, idx) => (
                <div key={item.pathway.id} className="relative">
                  {item.estimatedWeeks ? (
                    <div className="mb-1 text-right font-mono text-xs font-semibold text-emerald-600">
                      Estimated Completion: ~{item.estimatedWeeks} weeks at {weeklyHours}h/wk
                    </div>
                  ) : null}
                  <RecommendationCard recommendation={item} rank={idx + 1} />
                </div>
              ))
            )}
          </div>
        </section>
      ) : null}
    </main>
  );
}
