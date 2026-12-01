export type AuthUser = {
  email?: string;
  name?: string;
  role?: string;
};

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";
