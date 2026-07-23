import { useEffect, useMemo, useState } from "react";
import type {
  AdminPathwaySummary,
  Category,
  Difficulty,
  Interest,
  PathwayWriteInput,
  Project,
  Resource,
  Skill,
  Technology,
} from "@linuxdive/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  SortableStepList,
  type EditableStep,
} from "../../components/admin/SortableStepList";
import {
  createAdminPathway,
  fetchAdminCategories,
  fetchAdminInterests,
  fetchAdminPathway,
  fetchAdminPathways,
  fetchAdminProjects,
  fetchAdminResources,
  fetchAdminSkills,
  fetchAdminTechnologies,
  saveAdminPathwayCategories,
  saveAdminPathwayInterests,
  saveAdminPathwayProjects,
  saveAdminPathwayRelated,
  saveAdminPathwayResources,
  saveAdminPathwaySteps,
  saveAdminPathwayTechnologies,
  updateAdminPathway,
} from "../../lib/admin-api";

const emptyForm: PathwayWriteInput = {
  title: "",
  slug: "",
  overview: "",
  difficulty: "beginner",
  estimatedHours: 40,
  whyItMatters: "",
  futureOutlook: "",
  published: false,
  sortOrder: 0,
};

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

function moveOrdered(list: string[], id: string, direction: -1 | 1): string[] {
  const index = list.indexOf(id);
  if (index < 0) return list;
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item!);
  return copy;
}

export function AdminPathwayEditPage({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isNew = !id || id === "new";

  const [form, setForm] = useState<PathwayWriteInput>(emptyForm);
  const [steps, setSteps] = useState<EditableStep[]>([]);
  const [projectIds, setProjectIds] = useState<string[]>([]);
  const [resourceIds, setResourceIds] = useState<string[]>([]);
  const [technologyIds, setTechnologyIds] = useState<string[]>([]);
  const [interestIds, setInterestIds] = useState<string[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [relatedIds, setRelatedIds] = useState<string[]>([]);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allPathways, setAllPathways] = useState<AdminPathwaySummary[]>([]);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAdminSkills(),
      fetchAdminProjects(),
      fetchAdminResources(),
      fetchAdminTechnologies(),
      fetchAdminInterests(),
      fetchAdminCategories(),
      fetchAdminPathways(),
    ])
      .then(([s, p, r, t, i, cats, pathways]) => {
        if (!active) return;
        setSkills(s);
        setProjects(p);
        setResources(r);
        setTechnologies(t);
        setInterests(i);
        setCategories(cats);
        setAllPathways(pathways);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load catalog");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isNew || !id) return;
    let active = true;
    setLoading(true);
    fetchAdminPathway(id)
      .then((pathway) => {
        if (!active) return;
        setForm({
          title: pathway.title,
          slug: pathway.slug,
          overview: pathway.overview,
          difficulty: pathway.difficulty,
          estimatedHours: pathway.estimatedHours,
          whyItMatters: pathway.whyItMatters,
          futureOutlook: pathway.futureOutlook,
          published: pathway.published,
          sortOrder: pathway.sortOrder,
        });
        setSteps(
          pathway.steps.map((step) => ({
            key: step.id,
            id: step.id,
            title: step.title,
            summary: step.summary,
            stepType: step.stepType,
            skillId: step.skill?.id ?? null,
            position: step.position,
          })),
        );
        setProjectIds(pathway.projects.map((item) => item.id));
        setResourceIds(pathway.resources.map((item) => item.id));
        setTechnologyIds(pathway.technologies.map((item) => item.id));
        setInterestIds(pathway.interests.map((item) => item.id));
        setCategoryIds(pathway.categories.map((item) => item.id));
        setRelatedIds(pathway.relatedPathways.map((item) => item.id));
        setSlugTouched(true);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load pathway");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isNew]);

  const relatedOptions = useMemo(
    () => allPathways.filter((pathway) => pathway.id !== id),
    [allPathways, id],
  );

  async function saveAll() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const payload: PathwayWriteInput = {
        ...form,
        slug: slugify(form.slug || form.title),
      };

      let pathwayId = id;
      if (isNew) {
        const created = await createAdminPathway(payload);
        pathwayId = created.id;
      } else if (pathwayId) {
        await updateAdminPathway(pathwayId, payload);
      }
      if (!pathwayId) throw new Error("Missing pathway id");

      const stepPayload = steps.map((step, index) => ({
        id: step.id,
        title: step.title,
        summary: step.summary,
        stepType: step.stepType,
        skillId: step.skillId,
        position: index + 1,
      }));

      await saveAdminPathwaySteps(pathwayId, stepPayload);
      await saveAdminPathwayProjects(pathwayId, projectIds);
      await saveAdminPathwayResources(pathwayId, resourceIds);
      await saveAdminPathwayTechnologies(pathwayId, technologyIds);
      await saveAdminPathwayInterests(pathwayId, interestIds);
      await saveAdminPathwayCategories(pathwayId, categoryIds);
      await saveAdminPathwayRelated(pathwayId, relatedIds);

      setMessage("Saved.");
      if (isNew) {
        await navigate({
          to: "/admin/pathways/$id",
          params: { id: pathwayId },
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <p className="font-mono text-sm text-ink-soft">Loading pathway…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/admin/pathways"
            className="text-sm text-ink-soft hover:text-leaf-deep"
          >
            ← Pathways
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            {isNew ? "New pathway" : "Edit pathway"}
          </h1>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveAll()}
          className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save pathway"}
        </button>
      </div>

      {error ? (
        <p className="mb-4 text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mb-4 text-sm text-leaf-deep" role="status">
          {message}
        </p>
      ) : null}

      <p className="mb-6 text-sm text-ink-soft">
        Edit in the same order visitors read: overview → why → roadmap →
        projects → resources → outlook → related pathways.
      </p>

      <section className="space-y-4 border border-line bg-mist/40 p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
          What is this pathway?
        </p>
        <h2 className="text-xl font-semibold text-ink">Overview</h2>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Title</span>
          <input
            value={form.title}
            onChange={(event) => {
              const title = event.target.value;
              setForm((current) => ({
                ...current,
                title,
                slug: slugTouched ? current.slug : slugify(title),
              }));
            }}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Slug</span>
          <input
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setForm((current) => ({ ...current, slug: event.target.value }));
            }}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Overview</span>
          <textarea
            value={form.overview}
            onChange={(event) =>
              setForm((current) => ({ ...current, overview: event.target.value }))
            }
            rows={3}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Difficulty</span>
            <select
              value={form.difficulty}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  difficulty: event.target.value as Difficulty,
                }))
              }
              className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Estimated hours</span>
            <input
              type="number"
              min={0}
              value={form.estimatedHours}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  estimatedHours: Number(event.target.value),
                }))
              }
              className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Sort order</span>
            <input
              type="number"
              value={form.sortOrder}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  sortOrder: Number(event.target.value),
                }))
              }
              className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                published: event.target.checked,
              }))
            }
          />
          Published
        </label>
      </section>

      <section className="mt-8 space-y-4 border border-line bg-mist/40 p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
          Why does it matter?
        </p>
        <h2 className="text-xl font-semibold text-ink">Why it matters</h2>
        <textarea
          value={form.whyItMatters}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              whyItMatters: event.target.value,
            }))
          }
          rows={4}
          className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
        />
      </section>

      <section className="mt-8 space-y-4 border border-line bg-mist/40 p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
          What do I learn?
        </p>
        <h2 className="text-xl font-semibold text-ink">Roadmap</h2>
        <p className="text-sm text-ink-soft">
          Primary product surface. Drag steps to reorder. Resources are not
          attached to steps—add them in the Resources section below.
        </p>
        <SortableStepList steps={steps} skills={skills} onChange={setSteps} />
      </section>

      <OrderedAttachmentSection
        eyebrow="What should I build?"
        title="Projects"
        help="Select projects from the catalog. Order here is the order on the pathway page."
        items={projects.map((item) => ({
          id: item.id,
          label: item.title,
        }))}
        selectedIds={projectIds}
        onToggle={(value) => setProjectIds((current) => toggleId(current, value))}
        onMove={(id, direction) =>
          setProjectIds((current) => moveOrdered(current, id, direction))
        }
      />

      <OrderedAttachmentSection
        eyebrow="Where should I learn it?"
        title="Resources"
        help="One curated list for the whole pathway—docs, books, courses, repos, blogs. Add new resources in Catalog first."
        items={resources.map((item) => ({
          id: item.id,
          label: item.title,
        }))}
        selectedIds={resourceIds}
        onToggle={(value) => setResourceIds((current) => toggleId(current, value))}
        onMove={(id, direction) =>
          setResourceIds((current) => moveOrdered(current, id, direction))
        }
      />

      <section className="mt-8 space-y-4 border border-line bg-mist/40 p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
          Where can this lead?
        </p>
        <h2 className="text-xl font-semibold text-ink">Future outlook</h2>
        <textarea
          value={form.futureOutlook}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              futureOutlook: event.target.value,
            }))
          }
          rows={4}
          className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
        />
      </section>

      <AttachmentSection
        title="Related pathways"
        help="Shown in Continue your journey."
        items={relatedOptions.map((item) => ({
          id: item.id,
          label: item.title,
        }))}
        selectedIds={relatedIds}
        onToggle={(value) => setRelatedIds((current) => toggleId(current, value))}
      />

      <AttachmentSection
        title="Technologies"
        help="Shown as tags on the pathway hero."
        items={technologies.map((item) => ({
          id: item.id,
          label: item.name,
        }))}
        selectedIds={technologyIds}
        onToggle={(value) => setTechnologyIds((current) => toggleId(current, value))}
      />
      <AttachmentSection
        title="Interests"
        help="Used by the pathway finder for recommendations."
        items={interests.map((item) => ({
          id: item.id,
          label: item.name,
        }))}
        selectedIds={interestIds}
        onToggle={(value) => setInterestIds((current) => toggleId(current, value))}
      />
      <AttachmentSection
        title="Categories"
        help="Used on the homepage browse-by-category section."
        items={categories.map((item) => ({
          id: item.id,
          label: item.name,
        }))}
        selectedIds={categoryIds}
        onToggle={(value) => setCategoryIds((current) => toggleId(current, value))}
      />

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveAll()}
          className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save pathway"}
        </button>
      </div>
    </main>
  );
}

function AttachmentSection({
  title,
  help,
  items,
  selectedIds,
  onToggle,
}: {
  title: string;
  help?: string;
  items: { id: string; label: string }[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <section className="mt-8 space-y-3 border border-line bg-mist/40 p-5">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      {help ? <p className="text-sm text-ink-soft">{help}</p> : null}
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const selected = selectedIds.includes(item.id);
          return (
            <label
              key={item.id}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${
                selected ? "border-leaf bg-leaf/10" : "border-line bg-foam/60"
              }`}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggle(item.id)}
              />
              <span>{item.label}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

function OrderedAttachmentSection({
  eyebrow,
  title,
  help,
  items,
  selectedIds,
  onToggle,
  onMove,
}: {
  eyebrow: string;
  title: string;
  help: string;
  items: { id: string; label: string }[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}) {
  const ordered = selectedIds
    .map((id) => items.find((item) => item.id === id))
    .filter(Boolean) as { id: string; label: string }[];

  return (
    <section className="mt-8 space-y-4 border border-line bg-mist/40 p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
        {eyebrow}
      </p>
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <p className="text-sm text-ink-soft">{help}</p>

      {ordered.length > 0 ? (
        <ol className="space-y-2">
          {ordered.map((item, index) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 border border-line bg-foam px-3 py-2 text-sm"
            >
              <span>
                <span className="font-mono text-ink-soft/70">{index + 1}.</span>{" "}
                {item.label}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onMove(item.id, -1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onMove(item.id, 1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  className="text-copper hover:text-ink"
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-ink-soft">None selected yet.</p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const selected = selectedIds.includes(item.id);
          return (
            <label
              key={item.id}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${
                selected ? "border-leaf bg-leaf/10" : "border-line bg-foam/60"
              }`}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggle(item.id)}
              />
              <span>{item.label}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
