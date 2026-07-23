export type Env = Cloudflare.Env & {
  ADMIN_SESSION_SECRET: string;
  AI?: Ai;
};

export type AdminVariables = {
  admin: import("./db/admins").AdminRecord;
};

export type UserVariables = {
  user: import("./db/users").UserRecord;
};
