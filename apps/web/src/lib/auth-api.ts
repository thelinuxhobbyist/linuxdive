import type {
  PathwayProgressPayload,
  UserPublic,
  UserSession,
} from "@linuxdive/shared";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchUserSession(): Promise<UserSession> {
  return request("/api/auth/me");
}

export async function registerUser(
  email: string,
  password: string,
  displayName?: string,
): Promise<UserPublic> {
  const data = await request<{ ok: boolean; user: UserPublic }>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify({ email, password, displayName }),
    },
  );
  return data.user;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<UserPublic> {
  const data = await request<{ ok: boolean; user: UserPublic }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
  );
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await request("/api/auth/logout", { method: "POST" });
}

export async function fetchPathwayProgress(
  pathwaySlug: string,
): Promise<PathwayProgressPayload> {
  return request(`/api/auth/progress/${encodeURIComponent(pathwaySlug)}`);
}

export async function savePathwayProgressRemote(
  pathwaySlug: string,
  completedStepIds: string[],
  merge = false,
): Promise<PathwayProgressPayload> {
  return request(`/api/auth/progress/${encodeURIComponent(pathwaySlug)}`, {
    method: "PUT",
    body: JSON.stringify({ completedStepIds, merge }),
  });
}
