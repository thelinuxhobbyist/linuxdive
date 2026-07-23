import { useEffect, useState, type FormEvent } from "react";
import type {
  Difficulty,
  Interest,
  Project,
  Resource,
  ResourceType,
  Skill,
  Technology,
} from "@linuxdive/shared";
import {
  createAdminInterest,
  createAdminProject,
  createAdminResource,
  createAdminSkill,
  createAdminTechnology,
  deleteAdminInterest,
  deleteAdminProject,
  deleteAdminResource,
  deleteAdminSkill,
  deleteAdminTechnology,
  fetchAdminInterests,
  fetchAdminProjects,
  fetchAdminResources,
  fetchAdminSkills,
  fetchAdminTechnologies,
  updateAdminInterest,
  updateAdminProject,
  updateAdminResource,
  updateAdminSkill,
  updateAdminTechnology,
} from "../../lib/admin-api";

type Tab = "skills" | "technologies" | "projects" | "resources" | "interests";

export function AdminCatalogPage() {
  const [tab, setTab] = useState<Tab>("skills");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    setError(null);
    try {
      const [s, t, p, r, i] = await Promise.all([
        fetchAdminSkills(),
        fetchAdminTechnologies(),
        fetchAdminProjects(),
        fetchAdminResources(),
        fetchAdminInterests(),
      ]);
      setSkills(s);
      setTechnologies(t);
      setProjects(p);
      setResources(r);
      setInterests(i);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load catalog");
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold text-ink">Catalog</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Manage reusable skills, technologies, projects, resources, and interests.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["skills", "Skills"],
            ["technologies", "Technologies"],
            ["projects", "Projects"],
            ["resources", "Resources"],
            ["interests", "Interests"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`border px-3 py-1.5 text-sm ${
              tab === value
                ? "border-leaf bg-leaf/10 text-leaf-deep"
                : "border-line text-ink-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-4 text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-4 text-sm text-leaf-deep" role="status">
          {message}
        </p>
      ) : null}

      <div className="mt-8">
        {tab === "skills" ? (
          <SkillPanel
            items={skills}
            onChange={async () => {
              setMessage("Skills updated.");
              await reload();
            }}
            onError={setError}
          />
        ) : null}
        {tab === "technologies" ? (
          <TechnologyPanel
            items={technologies}
            onChange={async () => {
              setMessage("Technologies updated.");
              await reload();
            }}
            onError={setError}
          />
        ) : null}
        {tab === "projects" ? (
          <ProjectPanel
            items={projects}
            skills={skills}
            technologies={technologies}
            onChange={async () => {
              setMessage("Projects updated.");
              await reload();
            }}
            onError={setError}
          />
        ) : null}
        {tab === "resources" ? (
          <ResourcePanel
            items={resources}
            onChange={async () => {
              setMessage("Resources updated.");
              await reload();
            }}
            onError={setError}
          />
        ) : null}
        {tab === "interests" ? (
          <InterestPanel
            items={interests}
            onChange={async () => {
              setMessage("Interests updated.");
              await reload();
            }}
            onError={setError}
          />
        ) : null}
      </div>
    </main>
  );
}

function SkillPanel({
  items,
  onChange,
  onError,
}: {
  items: Skill[];
  onChange: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminSkill({ name, slug: "", description });
      setName("");
      setDescription("");
      await onChange();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="space-y-3 border border-line p-4">
        <h2 className="font-semibold text-ink">Add skill</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          rows={2}
        />
        <button
          type="submit"
          className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
        >
          Add
        </button>
      </form>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">{item.name}</p>
              <p className="text-sm text-ink-soft">{item.description}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                className="text-leaf-deep hover:underline"
                onClick={() => {
                  const nextName = window.prompt("Skill name", item.name);
                  if (!nextName) return;
                  const nextDescription =
                    window.prompt("Description", item.description) ??
                    item.description;
                  void updateAdminSkill(item.id, {
                    name: nextName,
                    slug: item.slug,
                    description: nextDescription,
                  })
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Update failed"),
                    );
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-copper hover:underline"
                onClick={() => {
                  if (!window.confirm(`Delete ${item.name}?`)) return;
                  void deleteAdminSkill(item.id)
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Delete failed"),
                    );
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TechnologyPanel({
  items,
  onChange,
  onError,
}: {
  items: Technology[];
  onChange: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [name, setName] = useState("");

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminTechnology({ name, slug: "" });
      setName("");
      await onChange();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="flex gap-3 border border-line p-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Technology name"
          className="flex-1 border border-line bg-foam px-3 py-2 text-sm"
          required
        />
        <button
          type="submit"
          className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
        >
          Add
        </button>
      </form>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3">
            <p className="font-medium text-ink">{item.name}</p>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                className="text-leaf-deep hover:underline"
                onClick={() => {
                  const nextName = window.prompt("Technology name", item.name);
                  if (!nextName) return;
                  void updateAdminTechnology(item.id, {
                    name: nextName,
                    slug: item.slug,
                  })
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Update failed"),
                    );
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-copper hover:underline"
                onClick={() => {
                  if (!window.confirm(`Delete ${item.name}?`)) return;
                  void deleteAdminTechnology(item.id)
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Delete failed"),
                    );
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectPanel({
  items,
  skills,
  technologies,
  onChange,
  onError,
}: {
  items: Project[];
  skills: Skill[];
  technologies: Technology[];
  onChange: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [estimatedHours, setEstimatedHours] = useState("");
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [technologyIds, setTechnologyIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  function resetForm() {
    setTitle("");
    setSummary("");
    setDifficulty("beginner");
    setEstimatedHours("");
    setSkillIds([]);
    setTechnologyIds([]);
    setEditingId(null);
  }

  function startEdit(item: Project) {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setDifficulty(item.difficulty);
    setEstimatedHours(
      item.estimatedHours != null ? String(item.estimatedHours) : "",
    );
    setSkillIds(item.skills.map((skill) => skill.id));
    setTechnologyIds(item.technologies.map((tech) => tech.id));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const hours =
      estimatedHours.trim() === ""
        ? null
        : Number.parseInt(estimatedHours, 10);
    if (hours != null && (Number.isNaN(hours) || hours < 0)) {
      onError("Estimated hours must be a non-negative number.");
      return;
    }

    const payload = {
      title,
      slug: "",
      summary,
      difficulty,
      estimatedHours: hours,
      skillIds,
      technologyIds,
    };

    try {
      if (editingId) {
        const existing = items.find((item) => item.id === editingId);
        await updateAdminProject(editingId, {
          ...payload,
          slug: existing?.slug ?? "",
        });
      } else {
        await createAdminProject(payload);
      }
      resetForm();
      await onChange();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-3 border border-line p-4">
        <h2 className="font-semibold text-ink">
          {editingId ? "Edit project" : "Add project"}
        </h2>
        <p className="text-sm text-ink-soft">
          Difficulty, time, skills, and technologies show on pathway project
          cards.
        </p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          required
        />
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Summary"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          rows={2}
          required
        />
        <div className="flex flex-wrap gap-3">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="border border-line bg-foam px-3 py-2 text-sm"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <input
            value={estimatedHours}
            onChange={(e) => setEstimatedHours(e.target.value)}
            placeholder="Estimated hours"
            inputMode="numeric"
            className="w-40 border border-line bg-foam px-3 py-2 text-sm"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm text-ink-soft">Skills you&apos;ll practise</legend>
          <div className="grid max-h-40 gap-1 overflow-y-auto sm:grid-cols-2">
            {skills.map((skill) => {
              const selected = skillIds.includes(skill.id);
              return (
                <label
                  key={skill.id}
                  className={`flex cursor-pointer items-center gap-2 border px-2 py-1.5 text-xs ${
                    selected ? "border-leaf bg-leaf/10" : "border-line bg-foam/60"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() =>
                      setSkillIds((current) =>
                        current.includes(skill.id)
                          ? current.filter((id) => id !== skill.id)
                          : [...current, skill.id],
                      )
                    }
                  />
                  {skill.name}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm text-ink-soft">Technologies used</legend>
          <div className="grid max-h-40 gap-1 overflow-y-auto sm:grid-cols-2">
            {technologies.map((tech) => {
              const selected = technologyIds.includes(tech.id);
              return (
                <label
                  key={tech.id}
                  className={`flex cursor-pointer items-center gap-2 border px-2 py-1.5 text-xs ${
                    selected ? "border-leaf bg-leaf/10" : "border-line bg-foam/60"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() =>
                      setTechnologyIds((current) =>
                        current.includes(tech.id)
                          ? current.filter((id) => id !== tech.id)
                          : [...current, tech.id],
                      )
                    }
                  />
                  {tech.name}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
          >
            {editingId ? "Save project" : "Add"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="border border-line px-4 py-2 text-sm text-ink-soft"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">{item.title}</p>
              <p className="text-sm text-ink-soft">{item.summary}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
                {item.difficulty}
                {item.estimatedHours != null
                  ? ` · ${item.estimatedHours}h`
                  : ""}
                {item.skills.length > 0
                  ? ` · ${item.skills.length} skills`
                  : ""}
                {item.technologies.length > 0
                  ? ` · ${item.technologies.length} techs`
                  : ""}
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                className="text-leaf-deep hover:underline"
                onClick={() => startEdit(item)}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-copper hover:underline"
                onClick={() => {
                  if (!window.confirm(`Delete ${item.title}?`)) return;
                  void deleteAdminProject(item.id)
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Delete failed"),
                    );
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResourcePanel({
  items,
  onChange,
  onError,
}: {
  items: Resource[];
  onChange: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [resourceType, setResourceType] = useState<ResourceType>("docs");
  const [description, setDescription] = useState("");
  const [body, setBody] = useState("");

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminResource({
        slug: "",
        title,
        url,
        resourceType,
        description,
        body,
      });
      setTitle("");
      setUrl("");
      setDescription("");
      setBody("");
      await onChange();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="space-y-3 border border-line p-4">
        <h2 className="font-semibold text-ink">Add resource</h2>
        <p className="text-sm text-ink-soft">
          Leave details empty to keep a direct external link. Fill details to create
          an internal page; external URL is then optional.
        </p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          required
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="External URL (optional if details are provided)"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
        />
        <select
          value={resourceType}
          onChange={(e) => setResourceType(e.target.value as ResourceType)}
          className="border border-line bg-foam px-3 py-2 text-sm"
        >
          <option value="docs">Docs</option>
          <option value="video">Video</option>
          <option value="book">Book</option>
          <option value="course">Course</option>
          <option value="repo">Repo</option>
          <option value="blog">Blog</option>
          <option value="other">Other</option>
        </select>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short list description"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          rows={2}
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Details page body (optional). When set, the list opens /resources/…"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          rows={6}
        />
        <button
          type="submit"
          className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
        >
          Add
        </button>
      </form>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">{item.title}</p>
              <p className="text-sm text-ink-soft">
                {item.body.trim()
                  ? `Details page · /resources/${item.slug}`
                  : item.url || "No link"}
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                className="text-leaf-deep hover:underline"
                onClick={() => {
                  const nextTitle = window.prompt("Title", item.title);
                  if (!nextTitle) return;
                  const nextUrl =
                    window.prompt(
                      "External URL (blank = none)",
                      item.url,
                    ) ?? item.url;
                  const nextDescription =
                    window.prompt("Short description", item.description) ??
                    item.description;
                  const nextBody =
                    window.prompt(
                      "Details body (blank = no details page)",
                      item.body,
                    ) ?? item.body;
                  void updateAdminResource(item.id, {
                    slug: item.slug,
                    title: nextTitle,
                    url: nextUrl.trim(),
                    resourceType: item.resourceType,
                    description: nextDescription,
                    body: nextBody,
                  })
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Update failed"),
                    );
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-copper hover:underline"
                onClick={() => {
                  if (!window.confirm(`Delete ${item.title}?`)) return;
                  void deleteAdminResource(item.id)
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Delete failed"),
                    );
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InterestPanel({
  items,
  onChange,
  onError,
}: {
  items: Interest[];
  onChange: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminInterest({
        name,
        slug: "",
        description,
        sortOrder: items.length + 1,
      });
      setName("");
      setDescription("");
      await onChange();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="space-y-3 border border-line p-4">
        <h2 className="font-semibold text-ink">Add interest</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full border border-line bg-foam px-3 py-2 text-sm"
          rows={2}
        />
        <button
          type="submit"
          className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
        >
          Add
        </button>
      </form>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item, index) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">{item.name}</p>
              <p className="text-sm text-ink-soft">{item.description}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                className="text-leaf-deep hover:underline"
                onClick={() => {
                  const nextName = window.prompt("Name", item.name);
                  if (!nextName) return;
                  const nextDescription =
                    window.prompt("Description", item.description) ??
                    item.description;
                  void updateAdminInterest(item.id, {
                    name: nextName,
                    slug: item.slug,
                    description: nextDescription,
                    sortOrder: index + 1,
                  })
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Update failed"),
                    );
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-copper hover:underline"
                onClick={() => {
                  if (!window.confirm(`Delete ${item.name}?`)) return;
                  void deleteAdminInterest(item.id)
                    .then(onChange)
                    .catch((err: unknown) =>
                      onError(err instanceof Error ? err.message : "Delete failed"),
                    );
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
