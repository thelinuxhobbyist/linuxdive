import { Link } from "@tanstack/react-router";
import { HeroTerminal } from "../components/HeroTerminal";
import { PathwayCard } from "../components/PathwayCard";
import { ProjectCard } from "../components/ProjectCard";
import { useSite } from "../lib/site";

function CtaLink({
  href,
  children,
  variant,
}: {
  href: string;
  children: React.ReactNode;
  variant: "primary" | "secondary" | "hero-secondary";
}) {
  const className =
    variant === "primary"
      ? "inline-flex items-center bg-leaf px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep"
      : variant === "hero-secondary"
        ? "inline-flex items-center border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
        : "inline-flex items-center border border-line bg-mist px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-leaf/40";

  if (href.startsWith("/onboarding")) {
    return (
      <Link to="/onboarding" className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("/assist")) {
    return (
      <Link to="/assist" className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("/pathways/")) {
    const slug = href.replace("/pathways/", "").split(/[?#]/)[0] ?? "";
    return (
      <Link to="/pathways/$slug" params={{ slug }} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

export function HomePage() {
  const site = useSite();

  if (!site) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 bg-slate-200 rounded" />
          <div className="h-12 w-3/4 bg-slate-200 rounded" />
          <div className="h-24 w-1/2 bg-slate-200 rounded" />
        </div>
      </main>
    );
  }

  const {
    settings,
    featuredPathways,
    recentPathways,
    popularPathways,
    featuredProjects,
    categories,
  } = site;

  return (
    <main>
      <section className="surface-hero relative overflow-hidden border-b border-slate-800">
        <div className="relative mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="animate-rise flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-sky-500/30 bg-sky-500/10 font-mono text-xs font-medium text-sky-300">
                ⚡ 100% Free & Open Source
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 font-mono text-xs font-medium text-emerald-300">
                🐧 Multi-Distro Supported
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 font-mono text-xs font-medium text-cyan-300">
                💻 Hands-On Projects
              </span>
            </div>

            <h1 className="animate-rise-delay text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl leading-[1.1]">
              Master Linux & Cloud. <br />
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                From First Command to DevOps.
              </span>
            </h1>

            <p className="animate-rise-delay-2 text-base leading-relaxed text-slate-300 sm:text-lg max-w-xl">
              Ditch endless tutorial hell. Get a personalized, project-backed learning roadmap tailored to your experience level, preferred distro, and career goals.
            </p>

            <div className="animate-rise-delay-2 pt-2 flex flex-wrap items-center gap-4">
              <CtaLink href="/onboarding" variant="primary">
                Launch 60-Sec Skill Check →
              </CtaLink>
              <CtaLink href="#featured" variant="hero-secondary">
                Explore Pathways
              </CtaLink>
            </div>
          </div>

          <div className="lg:col-span-5 animate-rise-delay-2">
            <HeroTerminal />
          </div>
        </div>
      </section>

      <section id="featured" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Curated
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Featured pathways
          </h2>
          {featuredPathways.length === 0 ? (
            <p className="mt-6 text-sm text-ink-soft">
              No featured pathways yet. Curate them from Admin → Site.
            </p>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featuredPathways.map((pathway) => (
                <PathwayCard key={pathway.id} pathway={pathway} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="recent" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Fresh
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Recently added
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recentPathways.map((pathway) => (
              <PathwayCard key={pathway.id} pathway={pathway} compact />
            ))}
          </div>
        </div>
      </section>

      <section id="popular" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Popular
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Popular pathways
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">
            Ranked by pathway views as people explore the catalog.
          </p>
          {popularPathways.length === 0 ? (
            <p className="mt-6 text-sm text-ink-soft">
              No published pathways yet.
            </p>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {popularPathways.map((pathway) => (
                <PathwayCard key={pathway.id} pathway={pathway} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="projects" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Build
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            {settings.featuredProjectsTitle}
          </h2>
          {settings.featuredProjectsBody ? (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
              {settings.featuredProjectsBody}
            </p>
          ) : null}
          {featuredProjects.length === 0 ? (
            <p className="mt-6 text-sm text-ink-soft">
              No featured projects yet. Curate them from Admin → Site.
            </p>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="categories" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Browse
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Browse by category
          </h2>
          <div className="mt-8 space-y-8">
            {categories.map((category) => (
              <div
                key={category.id}
                id={`category-${category.slug}`}
                className="scroll-mt-24 border border-line bg-mist/30 p-5 md:p-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-ink">
                      {category.name}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                      {category.description}
                    </p>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
                    {category.pathways.length} pathway
                    {category.pathways.length === 1 ? "" : "s"}
                  </p>
                </div>
                {category.pathways.length > 0 ? (
                  <ul className="mt-5 divide-y divide-line border-t border-line">
                    {category.pathways.map((pathway) => (
                      <li key={pathway.id}>
                        <Link
                          to="/pathways/$slug"
                          params={{ slug: pathway.slug }}
                          className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm transition-colors hover:text-leaf-deep"
                        >
                          <span className="font-medium text-ink">{pathway.title}</span>
                          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
                            {pathway.difficulty}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-ink-soft/70">
                    No published pathways in this category yet.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <div className="surface-panel max-w-3xl border border-line p-6 md:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
              Product
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              {settings.whyTitle}
            </h2>
            <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink-soft">
              {settings.whyBody}
            </p>
          </div>
        </div>
      </section>

      <section id="getting-started" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <div className="surface-accent flex flex-col gap-6 border p-6 md:flex-row md:items-end md:justify-between md:p-8">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-leaf-deep">
                Start here
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                {settings.gettingStartedTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                {settings.gettingStartedBody}
              </p>
            </div>
            <CtaLink href={settings.gettingStartedCtaHref} variant="primary">
              {settings.gettingStartedCtaLabel}
            </CtaLink>
          </div>
        </div>
      </section>
    </main>
  );
}
