import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  resourceHasExternalUrl,
  type Resource,
} from "@linuxdive/shared";
import { fetchResource, resourceTypeLabel } from "../lib/api";

export function ResourcePage({ slug }: { slug: string }) {
  const [resource, setResource] = useState<Resource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setResource(null);

    fetchResource(slug)
      .then((data) => {
        if (active) setResource(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load resource");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <p className="font-mono text-sm text-ink-soft">Loading resource…</p>
      </main>
    );
  }

  if (error || !resource) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <p className="text-copper" role="alert">
          {error ?? "Resource not found"}
        </p>
        <Link to="/" className="mt-4 inline-block text-sm text-leaf-deep underline">
          Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <Link
        to="/"
        hash="pathways"
        className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-leaf-deep"
      >
        ← Pathways
      </Link>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-copper">
        {resourceTypeLabel(resource.resourceType)}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        {resource.title}
      </h1>
      {resource.description ? (
        <p className="mt-4 text-base leading-relaxed text-ink-soft">
          {resource.description}
        </p>
      ) : null}

      <article className="mt-10 whitespace-pre-wrap border-t border-line pt-8 text-base leading-relaxed text-ink-soft">
        {resource.body}
      </article>

      {resourceHasExternalUrl(resource) ? (
        <div className="mt-10 border-t border-line pt-8">
          <p className="text-sm text-ink-soft">
            Continue with the external source for full material.
          </p>
          <a
            href={resource.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center bg-leaf px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-leaf-deep"
          >
            Open external resource
          </a>
        </div>
      ) : (
        <p className="mt-10 border-t border-line pt-8 text-sm text-ink-soft">
          This resource is provided on LinuxDive—no external link.
        </p>
      )}
    </main>
  );
}
