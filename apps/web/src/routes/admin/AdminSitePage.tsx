import { useEffect, useState, type FormEvent } from "react";
import type {
  AdminPathwaySummary,
  Category,
  FooterColumnKey,
  FooterLinkWriteInput,
  HeaderLink,
  Project,
  SiteSettings,
} from "@linuxdive/shared";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  fetchAdminHomepage,
  fetchAdminPathways,
  fetchAdminProjects,
  saveAdminFeaturedPathways,
  saveAdminFeaturedProjects,
  saveAdminFooterLinks,
  saveAdminHeaderLinks,
  saveAdminSiteSettings,
  updateAdminCategory,
} from "../../lib/admin-api";

type Tab = "copy" | "header" | "featured" | "projects" | "categories" | "footer";

type EditableHeaderLink = HeaderLink & { key: string };

const EMPTY_SETTINGS: SiteSettings = {
  heroBrand: "",
  heroHeadline: "",
  heroSubcopy: "",
  heroPrimaryCtaLabel: "",
  heroPrimaryCtaHref: "",
  heroSecondaryCtaLabel: "",
  heroSecondaryCtaHref: "",
  whyTitle: "",
  whyBody: "",
  gettingStartedTitle: "",
  gettingStartedBody: "",
  gettingStartedCtaLabel: "",
  gettingStartedCtaHref: "",
  featuredProjectsTitle: "",
  featuredProjectsBody: "",
  footerTagline: "",
  footerClosing: "",
};

type EditableFooterLink = FooterLinkWriteInput & { key: string };

function toggleOrdered(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

function moveId(list: string[], id: string, direction: -1 | 1): string[] {
  const index = list.indexOf(id);
  if (index < 0) return list;
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item!);
  return copy;
}

export function AdminSitePage() {
  const [tab, setTab] = useState<Tab>("copy");
  const [settings, setSettings] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [pathways, setPathways] = useState<AdminPathwaySummary[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [featuredIds, setFeaturedIds] = useState<string[]>([]);
  const [featuredProjectIds, setFeaturedProjectIds] = useState<string[]>([]);
  const [popularPreview, setPopularPreview] = useState<AdminPathwaySummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [headerLinks, setHeaderLinks] = useState<EditableHeaderLink[]>([]);
  const [footerLinks, setFooterLinks] = useState<EditableFooterLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    setError(null);
    const [homepage, allPathways, allProjects, allCategories] = await Promise.all([
      fetchAdminHomepage(),
      fetchAdminPathways(),
      fetchAdminProjects(),
      fetchAdminCategories(),
    ]);
    setSettings(homepage.settings);
    setPathways(allPathways);
    setProjects(allProjects);
    setFeaturedIds(homepage.featuredPathways.map((item) => item.id));
    setFeaturedProjectIds(homepage.featuredProjects.map((item) => item.id));
    setPopularPreview(
      homepage.popularPathways.map((item) => {
        const match = allPathways.find((pathway) => pathway.id === item.id);
        return (
          match ?? {
            ...item,
            sortOrder: 0,
            updatedAt: "",
          }
        );
      }),
    );
    setCategories(allCategories);
    setHeaderLinks(
      homepage.headerLinks.map((link, index) => ({
        key: `header-${index}-${link.href}`,
        label: link.label,
        href: link.href,
        emphasis: Boolean(link.emphasis),
      })),
    );
    setFooterLinks(
      homepage.footerLinks
        .filter((link) => !link.href.startsWith("/admin"))
        .map((link, index) => ({
          key: link.id || `link-${index}`,
          columnKey: link.columnKey,
          label: link.label,
          href: link.href,
          position: link.position,
        })),
    );
  }

  useEffect(() => {
    let active = true;
    reload()
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load site");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function withSave(action: () => Promise<void>, success: string) {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await action();
      setMessage(success);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <p className="font-mono text-sm text-ink-soft">Loading site content…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Site</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Edit homepage copy, header navigation, featured lists, categories, and
        footer links without touching code.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["copy", "Homepage copy"],
            ["header", "Header nav"],
            ["featured", "Featured pathways"],
            ["projects", "Featured projects"],
            ["categories", "Categories"],
            ["footer", "Footer"],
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

      {tab === "copy" ? (
        <CopyForm
          settings={settings}
          saving={saving}
          onChange={setSettings}
          onSave={() =>
            void withSave(async () => {
              const saved = await saveAdminSiteSettings(settings);
              setSettings(saved);
            }, "Homepage copy saved.")
          }
        />
      ) : null}

      {tab === "header" ? (
        <HeaderEditor
          links={headerLinks}
          saving={saving}
          onChange={setHeaderLinks}
          onSave={() =>
            void withSave(async () => {
              const saved = await saveAdminHeaderLinks(
                headerLinks.map(({ label, href, emphasis }) => ({
                  label,
                  href,
                  emphasis,
                })),
              );
              setHeaderLinks(
                saved.map((link, index) => ({
                  key: `header-${index}-${link.href}`,
                  label: link.label,
                  href: link.href,
                  emphasis: Boolean(link.emphasis),
                })),
              );
            }, "Header navigation saved.")
          }
        />
      ) : null}

      {tab === "featured" ? (
        <PathwayPicker
          title="Featured pathways"
          help="Order on the homepage follows the order below."
          pathways={pathways}
          selectedIds={featuredIds}
          saving={saving}
          onToggle={(id) => setFeaturedIds((current) => toggleOrdered(current, id))}
          onMove={(id, direction) =>
            setFeaturedIds((current) => moveId(current, id, direction))
          }
          onSave={() =>
            void withSave(async () => {
              const homepage = await saveAdminFeaturedPathways(featuredIds);
              setFeaturedIds(homepage.featuredPathways.map((item) => item.id));
            }, "Featured pathways saved.")
          }
        />
      ) : null}

      {tab === "projects" ? (
        <div className="mt-8 space-y-8">
          <fieldset className="space-y-3 border border-line bg-mist/40 p-5">
            <legend className="px-1 text-lg font-semibold text-ink">
              Projects section copy
            </legend>
            <TextField
              label="Title"
              value={settings.featuredProjectsTitle}
              onChange={(value) =>
                setSettings((current) => ({
                  ...current,
                  featuredProjectsTitle: value,
                }))
              }
            />
            <TextArea
              label="Intro"
              value={settings.featuredProjectsBody}
              onChange={(value) =>
                setSettings((current) => ({
                  ...current,
                  featuredProjectsBody: value,
                }))
              }
            />
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                void withSave(async () => {
                  const saved = await saveAdminSiteSettings(settings);
                  setSettings(saved);
                }, "Projects section copy saved.")
              }
              className="inline-flex items-center bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              {saving ? "Saving…" : "Save copy"}
            </button>
          </fieldset>

          <ProjectPicker
            projects={projects}
            selectedIds={featuredProjectIds}
            saving={saving}
            onToggle={(id) =>
              setFeaturedProjectIds((current) => toggleOrdered(current, id))
            }
            onMove={(id, direction) =>
              setFeaturedProjectIds((current) => moveId(current, id, direction))
            }
            onSave={() =>
              void withSave(async () => {
                const homepage = await saveAdminFeaturedProjects(
                  featuredProjectIds,
                );
                setFeaturedProjectIds(
                  homepage.featuredProjects.map((item) => item.id),
                );
              }, "Featured projects saved.")
            }
          />

          <div className="border border-line bg-mist/30 p-5">
            <h2 className="text-lg font-semibold text-ink">Popular pathways</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Automatic — ranked by public pathway page views. No manual curation.
            </p>
            <ol className="mt-4 space-y-2">
              {popularPreview.map((pathway, index) => (
                <li
                  key={pathway.id}
                  className="border border-line bg-foam/50 px-3 py-2 text-sm text-ink"
                >
                  <span className="font-mono text-ink-soft/70">{index + 1}.</span>{" "}
                  {pathway.title}
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}

      {tab === "categories" ? (
        <CategoriesPanel
          categories={categories}
          saving={saving}
          onReload={async () => {
            setCategories(await fetchAdminCategories());
          }}
          onError={setError}
          onMessage={setMessage}
          setSaving={setSaving}
        />
      ) : null}

      {tab === "footer" ? (
        <FooterEditor
          links={footerLinks}
          saving={saving}
          onChange={setFooterLinks}
          onSave={() =>
            void withSave(async () => {
              const payload = footerLinks.map((link, index) => ({
                columnKey: link.columnKey,
                label: link.label,
                href: link.href,
                position: index + 1,
              }));
              const saved = await saveAdminFooterLinks(payload);
              setFooterLinks(
                saved.map((link, index) => ({
                  key: link.id || `link-${index}`,
                  columnKey: link.columnKey,
                  label: link.label,
                  href: link.href,
                  position: link.position,
                })),
              );
            }, "Footer links saved.")
          }
        />
      ) : null}
    </main>
  );
}

function CopyForm({
  settings,
  saving,
  onChange,
  onSave,
}: {
  settings: SiteSettings;
  saving: boolean;
  onChange: (value: SiteSettings) => void;
  onSave: () => void;
}) {
  function field<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  return (
    <form
      className="mt-8 space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <fieldset className="space-y-3 border border-line bg-mist/40 p-5">
        <legend className="px-1 text-lg font-semibold text-ink">Hero</legend>
        <TextField
          label="Brand"
          value={settings.heroBrand}
          onChange={(value) => field("heroBrand", value)}
        />
        <TextField
          label="Headline"
          value={settings.heroHeadline}
          onChange={(value) => field("heroHeadline", value)}
        />
        <TextArea
          label="Subcopy"
          value={settings.heroSubcopy}
          onChange={(value) => field("heroSubcopy", value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Primary CTA label"
            value={settings.heroPrimaryCtaLabel}
            onChange={(value) => field("heroPrimaryCtaLabel", value)}
          />
          <TextField
            label="Primary CTA href"
            value={settings.heroPrimaryCtaHref}
            onChange={(value) => field("heroPrimaryCtaHref", value)}
          />
          <TextField
            label="Secondary CTA label"
            value={settings.heroSecondaryCtaLabel}
            onChange={(value) => field("heroSecondaryCtaLabel", value)}
          />
          <TextField
            label="Secondary CTA href"
            value={settings.heroSecondaryCtaHref}
            onChange={(value) => field("heroSecondaryCtaHref", value)}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border border-line bg-mist/40 p-5">
        <legend className="px-1 text-lg font-semibold text-ink">Why LinuxDive</legend>
        <TextField
          label="Title"
          value={settings.whyTitle}
          onChange={(value) => field("whyTitle", value)}
        />
        <TextArea
          label="Body"
          rows={5}
          value={settings.whyBody}
          onChange={(value) => field("whyBody", value)}
        />
      </fieldset>

      <fieldset className="space-y-3 border border-line bg-mist/40 p-5">
        <legend className="px-1 text-lg font-semibold text-ink">Getting started</legend>
        <TextField
          label="Title"
          value={settings.gettingStartedTitle}
          onChange={(value) => field("gettingStartedTitle", value)}
        />
        <TextArea
          label="Body"
          value={settings.gettingStartedBody}
          onChange={(value) => field("gettingStartedBody", value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="CTA label"
            value={settings.gettingStartedCtaLabel}
            onChange={(value) => field("gettingStartedCtaLabel", value)}
          />
          <TextField
            label="CTA href"
            value={settings.gettingStartedCtaHref}
            onChange={(value) => field("gettingStartedCtaHref", value)}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border border-line bg-mist/40 p-5">
        <legend className="px-1 text-lg font-semibold text-ink">Footer text</legend>
        <TextField
          label="Tagline"
          value={settings.footerTagline}
          onChange={(value) => field("footerTagline", value)}
        />
        <TextField
          label="Closing line"
          value={settings.footerClosing}
          onChange={(value) => field("footerClosing", value)}
        />
      </fieldset>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save copy"}
      </button>
    </form>
  );
}

function ProjectPicker({
  projects,
  selectedIds,
  saving,
  onToggle,
  onMove,
  onSave,
}: {
  projects: Project[];
  selectedIds: string[];
  saving: boolean;
  onToggle: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onSave: () => void;
}) {
  const ordered = selectedIds
    .map((id) => projects.find((project) => project.id === id))
    .filter(Boolean) as Project[];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-ink">Featured projects</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Order on the homepage follows the order below.
        </p>
      </div>

      {ordered.length > 0 ? (
        <ol className="space-y-2 border border-line bg-mist/40 p-4">
          {ordered.map((project, index) => (
            <li
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-2 border border-line bg-foam/60 px-3 py-2 text-sm"
            >
              <span>
                <span className="font-mono text-ink-soft/70">{index + 1}.</span>{" "}
                {project.title}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onMove(project.id, -1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onMove(project.id, 1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(project.id)}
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
        {projects.map((project) => {
          const selected = selectedIds.includes(project.id);
          return (
            <label
              key={project.id}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${
                selected ? "border-leaf bg-leaf/10" : "border-line bg-mist/30"
              }`}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggle(project.id)}
              />
              <span>{project.title}</span>
            </label>
          );
        })}
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save selection"}
      </button>
    </div>
  );
}

function PathwayPicker({
  title,
  help,
  pathways,
  selectedIds,
  saving,
  onToggle,
  onMove,
  onSave,
}: {
  title: string;
  help: string;
  pathways: AdminPathwaySummary[];
  selectedIds: string[];
  saving: boolean;
  onToggle: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onSave: () => void;
}) {
  const ordered = selectedIds
    .map((id) => pathways.find((pathway) => pathway.id === id))
    .filter(Boolean) as AdminPathwaySummary[];

  return (
    <div className="mt-8 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{help}</p>
      </div>

      {ordered.length > 0 ? (
        <ol className="space-y-2 border border-line bg-mist/40 p-4">
          {ordered.map((pathway, index) => (
            <li
              key={pathway.id}
              className="flex flex-wrap items-center justify-between gap-2 border border-line bg-foam/60 px-3 py-2 text-sm"
            >
              <span>
                <span className="font-mono text-ink-soft/70">{index + 1}.</span>{" "}
                {pathway.title}
                {!pathway.published ? (
                  <span className="ml-2 font-mono text-[11px] uppercase text-copper">
                    draft
                  </span>
                ) : null}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onMove(pathway.id, -1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onMove(pathway.id, 1)}
                  className="text-ink-soft hover:text-ink"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(pathway.id)}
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
        {pathways.map((pathway) => {
          const selected = selectedIds.includes(pathway.id);
          return (
            <label
              key={pathway.id}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${
                selected ? "border-leaf bg-leaf/10" : "border-line bg-mist/30"
              }`}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggle(pathway.id)}
              />
              <span>
                {pathway.title}
                {!pathway.published ? " (draft)" : ""}
              </span>
            </label>
          );
        })}
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save selection"}
      </button>
    </div>
  );
}

function CategoriesPanel({
  categories,
  saving,
  onReload,
  onError,
  onMessage,
  setSaving,
}: {
  categories: Category[];
  saving: boolean;
  onReload: () => Promise<void>;
  onError: (value: string | null) => void;
  onMessage: (value: string | null) => void;
  setSaving: (value: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [published, setPublished] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    onError(null);
    onMessage(null);
    try {
      const input = {
        name: name.trim(),
        slug: slug.trim() || name.trim(),
        description: description.trim(),
        sortOrder,
        published,
      };
      if (editingId) {
        await updateAdminCategory(editingId, input);
        onMessage("Category updated.");
      } else {
        await createAdminCategory(input);
        onMessage("Category created.");
      }
      setName("");
      setSlug("");
      setDescription("");
      setSortOrder(categories.length + 1);
      setPublished(true);
      setEditingId(null);
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Category save failed");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description);
    setSortOrder(category.sortOrder);
    setPublished(category.published);
  }

  return (
    <div className="mt-8 space-y-6">
      <form
        onSubmit={(event) => void submit(event)}
        className="space-y-3 border border-line bg-mist/40 p-5"
      >
        <h2 className="text-xl font-semibold text-ink">
          {editingId ? "Edit category" : "New category"}
        </h2>
        <TextField label="Name" value={name} onChange={setName} required />
        <TextField label="Slug" value={slug} onChange={setSlug} />
        <TextArea
          label="Description"
          value={description}
          onChange={setDescription}
        />
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Sort order</span>
          <input
            type="number"
            value={sortOrder}
            onChange={(event) => setSortOrder(Number(event.target.value))}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
          />
          Published on homepage browse section
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {saving ? "Saving…" : editingId ? "Update" : "Create"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName("");
                setSlug("");
                setDescription("");
                setPublished(true);
              }}
              className="text-sm text-ink-soft hover:text-ink"
            >
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex flex-wrap items-start justify-between gap-3 border border-line bg-mist/30 px-4 py-3"
          >
            <div>
              <p className="font-medium text-ink">{category.name}</p>
              <p className="mt-1 font-mono text-[11px] text-ink-soft/70">
                {category.slug} · order {category.sortOrder}
                {category.published ? "" : " · unpublished"}
              </p>
              <p className="mt-1 text-sm text-ink-soft">{category.description}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                onClick={() => startEdit(category)}
                className="text-leaf-deep hover:text-ink"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  void (async () => {
                    if (!confirm(`Delete category “${category.name}”?`)) return;
                    setSaving(true);
                    onError(null);
                    try {
                      await deleteAdminCategory(category.id);
                      onMessage("Category deleted.");
                      await onReload();
                    } catch (err: unknown) {
                      onError(
                        err instanceof Error ? err.message : "Delete failed",
                      );
                    } finally {
                      setSaving(false);
                    }
                  })();
                }}
                className="text-copper hover:text-ink"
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

function HeaderEditor({
  links,
  saving,
  onChange,
  onSave,
}: {
  links: EditableHeaderLink[];
  saving: boolean;
  onChange: (links: EditableHeaderLink[]) => void;
  onSave: () => void;
}) {
  function updateLink(key: string, patch: Partial<EditableHeaderLink>) {
    onChange(links.map((link) => (link.key === key ? { ...link, ...patch } : link)));
  }

  return (
    <div className="mt-8 space-y-6">
      <p className="text-sm text-ink-soft">
        Top navigation for the public site. Include a{" "}
        <strong className="font-medium text-ink">Home</strong> link to{" "}
        <code className="font-mono text-ink">/</code> so visitors can always return.
        Mark one item as emphasis for the CTA style (usually “Find pathway”).
      </p>

      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.key}
            className="grid gap-2 border border-line bg-mist/40 p-3 sm:grid-cols-[1fr_1fr_auto_auto]"
          >
            <input
              value={link.label}
              onChange={(event) =>
                updateLink(link.key, { label: event.target.value })
              }
              placeholder="Label"
              className="border border-line bg-foam px-3 py-2 text-sm outline-none focus:border-leaf"
            />
            <input
              value={link.href}
              onChange={(event) =>
                updateLink(link.key, { href: event.target.value })
              }
              placeholder="/ or /#featured"
              className="border border-line bg-foam px-3 py-2 text-sm outline-none focus:border-leaf"
            />
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={Boolean(link.emphasis)}
                onChange={(event) =>
                  updateLink(link.key, { emphasis: event.target.checked })
                }
              />
              CTA
            </label>
            <button
              type="button"
              onClick={() =>
                onChange(links.filter((item) => item.key !== link.key))
              }
              className="text-sm text-copper hover:text-ink"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          onChange([
            ...links,
            {
              key: `new-header-${Date.now()}`,
              label: "",
              href: "/",
              emphasis: false,
            },
          ])
        }
        className="text-sm text-leaf-deep hover:text-ink"
      >
        Add link
      </button>

      <div>
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save header nav"}
        </button>
      </div>
    </div>
  );
}

function FooterEditor({
  links,
  saving,
  onChange,
  onSave,
}: {
  links: EditableFooterLink[];
  saving: boolean;
  onChange: (links: EditableFooterLink[]) => void;
  onSave: () => void;
}) {
  const columns: FooterColumnKey[] = ["explore", "learn", "about"];

  function updateLink(key: string, patch: Partial<EditableFooterLink>) {
    onChange(links.map((link) => (link.key === key ? { ...link, ...patch } : link)));
  }

  return (
    <div className="mt-8 space-y-6">
      <p className="text-sm text-ink-soft">
        Links are grouped into Explore, Learn, and About. Use paths such as{" "}
        <code className="font-mono text-ink">/</code>,{" "}
        <code className="font-mono text-ink">/onboarding</code>, or{" "}
        <code className="font-mono text-ink">/#featured</code>. Do not add admin
        URLs here.
      </p>

      {columns.map((column) => {
        const columnLinks = links.filter((link) => link.columnKey === column);
        return (
          <section key={column} className="border border-line bg-mist/40 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold capitalize text-ink">{column}</h2>
              <button
                type="button"
                onClick={() =>
                  onChange([
                    ...links,
                    {
                      key: `new-${column}-${Date.now()}`,
                      columnKey: column,
                      label: "",
                      href: "/",
                      position: links.length + 1,
                    },
                  ])
                }
                className="text-sm text-leaf-deep hover:text-ink"
              >
                Add link
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {columnLinks.map((link) => (
                <div
                  key={link.key}
                  className="grid gap-2 border border-line bg-foam/50 p-3 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <input
                    value={link.label}
                    onChange={(event) =>
                      updateLink(link.key, { label: event.target.value })
                    }
                    placeholder="Label"
                    className="border border-line bg-foam px-3 py-2 text-sm outline-none focus:border-leaf"
                  />
                  <input
                    value={link.href}
                    onChange={(event) =>
                      updateLink(link.key, { href: event.target.value })
                    }
                    placeholder="/path or https://"
                    className="border border-line bg-foam px-3 py-2 text-sm outline-none focus:border-leaf"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange(links.filter((item) => item.key !== link.key))
                    }
                    className="text-sm text-copper hover:text-ink"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {columnLinks.length === 0 ? (
                <p className="text-sm text-ink-soft">No links in this column.</p>
              ) : null}
            </div>
          </section>
        );
      })}

      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="inline-flex items-center bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save footer links"}
      </button>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-ink-soft">{label}</span>
      <input
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-ink-soft">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
      />
    </label>
  );
}
