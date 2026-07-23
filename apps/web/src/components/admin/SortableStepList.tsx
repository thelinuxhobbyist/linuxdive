import { useState, type DragEvent } from "react";
import type { PathwayStepWriteInput, Skill, StepType } from "@linuxdive/shared";

export type EditableStep = PathwayStepWriteInput & { key: string };

export function SortableStepList({
  steps,
  skills,
  onChange,
}: {
  steps: EditableStep[];
  skills: Skill[];
  onChange: (next: EditableStep[]) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function updateStep(index: number, patch: Partial<EditableStep>) {
    onChange(
      steps.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    );
  }

  function removeStep(index: number) {
    onChange(steps.filter((_, i) => i !== index));
  }

  function addStep() {
    onChange([
      ...steps,
      {
        key: `new-${crypto.randomUUID()}`,
        title: "",
        summary: "",
        stepType: "skill",
        skillId: null,
        position: steps.length + 1,
      },
    ]);
  }

  function onDragStart(index: number) {
    setDragIndex(index);
  }

  function onDragOver(event: DragEvent, index: number) {
    event.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    const next = [...steps];
    const [moved] = next.splice(dragIndex, 1);
    if (!moved) return;
    next.splice(index, 0, moved);
    setDragIndex(index);
    onChange(next.map((step, i) => ({ ...step, position: i + 1 })));
  }

  function onDragEnd() {
    setDragIndex(null);
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {steps.map((step, index) => (
          <li
            key={step.key}
            draggable
            onDragStart={() => onDragStart(index)}
            onDragOver={(event) => onDragOver(event, index)}
            onDragEnd={onDragEnd}
            className={`border border-line bg-mist/70 p-4 ${
              dragIndex === index ? "opacity-60" : ""
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="cursor-grab font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70 active:cursor-grabbing">
                Drag · Step {index + 1}
              </p>
              <button
                type="button"
                onClick={() => removeStep(index)}
                className="text-sm text-copper hover:underline"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block text-ink-soft">Title</span>
                <input
                  value={step.title}
                  onChange={(event) =>
                    updateStep(index, { title: event.target.value })
                  }
                  className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-ink-soft">Type</span>
                <select
                  value={step.stepType}
                  onChange={(event) =>
                    updateStep(index, {
                      stepType: event.target.value as StepType,
                    })
                  }
                  className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
                >
                  <option value="skill">Skill</option>
                  <option value="milestone">Milestone</option>
                </select>
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="mb-1 block text-ink-soft">Summary</span>
                <textarea
                  value={step.summary}
                  onChange={(event) =>
                    updateStep(index, { summary: event.target.value })
                  }
                  rows={2}
                  className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="mb-1 block text-ink-soft">Linked skill</span>
                <select
                  value={step.skillId ?? ""}
                  onChange={(event) =>
                    updateStep(index, {
                      skillId: event.target.value || null,
                    })
                  }
                  className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
                >
                  <option value="">None</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={addStep}
        className="inline-flex items-center border border-ink/20 bg-mist/60 px-4 py-2 text-sm font-semibold text-ink transition hover:border-leaf hover:text-leaf-deep"
      >
        Add step
      </button>
    </div>
  );
}
