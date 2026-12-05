import { db, useDb } from "@/services/store";
import { getAuthToken, setAuthToken } from "@/lib/api";
import { authService, mapAuthUser, setStoredUser } from "@/services/desanusaService";
import type { Role, User } from "@/types";

function mapAppRoleToApiRegisterRole(role: Role): "umkm_owner" | "tourist" | "investor_partner" {
  switch (role) {
    case "umkm":
      return "umkm_owner";
    case "mitra":
      return "investor_partner";
    case "masyarakat":
    default:
      return "tourist";
  }
}

/** Authentication helpers for demo accounts and users returned by the Laravel API. */
export const auth = {
  login(email: string, password: string): User | null {
    const user = db.list("users").find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password || !user.active) return null;
    db.set({ sessionUserId: user.id });
    return user;
  },
  loginAs(userId: string) {
    db.set({ sessionUserId: userId });
  },
  loginWithUser(user: User) {
    const users = db.list("users");
    const existing = users.find((entry) => entry.id === user.id);
    const authenticatedUser = existing ? { ...existing, ...user } : user;
    db.set({
      users: [authenticatedUser, ...users.filter((entry) => entry.id !== user.id)],
      sessionUserId: user.id,
    });
  },
  logout() {
    const request = getAuthToken() ? authService.logout() : null;
    setAuthToken(null);
    setStoredUser(null);
    db.set({ sessionUserId: null });
    if (request) {
      void request.catch((error: unknown) => {
        console.error("Gagal mengakhiri sesi di server.", error);
      });
    }
  },
  emailTaken(email: string): boolean {
    return db.list("users").some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  },
  async register(input: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role: Role;
    villageId?: string;
    org?: string;
  }): Promise<User> {
    const numericVillageId =
      input.villageId && /^\d+$/.test(input.villageId.trim())
        ? Number(input.villageId.trim())
        : null;

    const apiResponse = await authService.register({
      name: input.name.trim(),
      email: input.email.trim(),
      password: input.password,
      password_confirmation: input.password,
      phone: input.phone.trim() || null,
      role: mapAppRoleToApiRegisterRole(input.role),
      village_id: numericVillageId,
    });

    const user: User = {
      ...mapAuthUser(apiResponse.user),
      ...(numericVillageId === null ? {} : { villageId: String(numericVillageId) }),
      org: input.org,
    };

    const existingUsers = db
      .list("users")
      .filter((u) => u.id !== user.id && u.email !== user.email);
    db.set({
      users: [user, ...existingUsers],
      sessionUserId: user.id,
    });

    return user;
  },
  resetPassword(email: string, password: string): boolean {
    const user = db.list("users").find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return false;
    db.update("users", user.id, { password });
    return true;
  },
};

export function useAuth() {
  const s = useDb();
  const user = s.users.find((u) => u.id === s.sessionUserId) ?? null;
  return { user, ...auth };
}
