import { useEffect, useState } from "react";

const SIMULATED_STEPS = [
  {
    cmd: "linuxdive --assess --profile=beginner",
    output: [
      "> Analyzing experience level...",
      "> Detected: Curious Explorer (0-1 yrs experience)",
      "> Target Distro: Ubuntu 24.04 LTS",
    ],
  },
  {
    cmd: "linuxdive --recommend-pathway",
    output: [
      "✓ Best Fit: Linux System Fundamentals (35 Hours)",
      "✓ Match Score: 98% (Includes 12 Hands-on Projects)",
      "→ Step 1: File Systems & Permission Models (chmod 755)",
    ],
  },
  {
    cmd: "linuxdive --start-lab --step=1",
    output: [
      "⚡ Launching WebAssembly Lab Environment...",
      "✓ Shell Connected: learner@linuxdive-node:~$",
      "Ready to execute first command!",
    ],
  },
];

export function HeroTerminal() {
  const [stepIndex, setStepIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [showOutput, setShowOutput] = useState(false);

  useEffect(() => {
    const current = SIMULATED_STEPS[stepIndex];
    if (!current) return;

    let charIndex = 0;
    setTypedText("");
    setShowOutput(false);

    const typeInterval = setInterval(() => {
      if (charIndex <= current.cmd.length) {
        setTypedText(current.cmd.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setShowOutput(true);

        const nextTimeout = setTimeout(() => {
          setStepIndex((prev) => (prev + 1) % SIMULATED_STEPS.length);
        }, 4000);

        return () => clearTimeout(nextTimeout);
      }
    }, 45);

    return () => clearInterval(typeInterval);
  }, [stepIndex]);

  const current = SIMULATED_STEPS[stepIndex];

  return (
    <div className="terminal-box rounded-lg overflow-hidden text-left font-mono text-xs shadow-2xl">
      {/* Terminal Titlebar */}
      <div className="flex items-center justify-between bg-[#111827] px-4 py-2.5 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-rose-500/80" />
          <div className="h-3 w-3 rounded-full bg-amber-500/80" />
          <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
        </div>
        <span className="text-[11px] text-slate-400 font-medium tracking-wide">
          bash — linuxdive-cli v2.0
        </span>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest">
          LIVE DEMO
        </div>
      </div>

      {/* Terminal Content Body */}
      <div className="p-5 space-y-3 min-h-[190px] text-slate-200 bg-[#090d16]/90">
        <div className="flex items-center space-x-2 text-emerald-400">
          <span className="text-cyan-400">learner@linuxdive</span>
          <span className="text-slate-500">:</span>
          <span className="text-blue-400">~</span>
          <span className="text-slate-300">$</span>
          <span>{typedText}</span>
          <span className="inline-block w-2 h-4 bg-emerald-400 animate-terminal-cursor" />
        </div>

        {showOutput && current ? (
          <div className="space-y-1.5 pt-1 text-slate-300 transition-all duration-300 ease-in">
            {current.output.map((line, idx) => {
              const isHighlight = line.startsWith("✓") || line.startsWith("⚡");
              const isInfo = line.startsWith(">");
              return (
                <p
                  key={idx}
                  className={`${
                    isHighlight
                      ? "text-emerald-400 font-semibold"
                      : isInfo
                        ? "text-sky-400"
                        : "text-slate-400"
                  }`}
                >
                  {line}
                </p>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
