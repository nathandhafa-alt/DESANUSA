import { db, useDb } from "@/services/store";
import { getAuthToken, setAuthToken } from "@/lib/api";
import { authService } from "@/services/desanusaService";
import type { Role, User } from "@/types";
import { uid } from "@/utils/format";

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
  register(input: { name: string; email: string; password: string; phone: string; role: Role; villageId?: string; org?: string }): User {
    const user: User = { id: uid("usr"), active: true, ...input };
    db.create("users", user);
    if (input.role === "umkm" && input.villageId) {
      const v = db.find("villages", input.villageId);
      db.create("umkm", {
        id: uid("u"), villageId: input.villageId, ownerId: user.id, name: input.org || `Usaha ${input.name}`,
        category: "Kuliner", description: "Profil usaha belum dilengkapi.", image: "kuliner", address: v?.address ?? "",
        phone: input.phone, owner: input.name, since: new Date().getFullYear(), lat: v?.lat ?? -7.2, lng: v?.lng ?? 110.2,
      });
    }
    db.notify((u) => u.role === "super", { title: "Pengguna baru terdaftar", text: `${user.name} mendaftar di DESANUSA.`, link: "/dashboard/pengguna" });
    db.set({ sessionUserId: user.id });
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
