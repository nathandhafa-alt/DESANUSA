/**
 * Client-side data store for the frontend-only phase.
 *
 * Everything the UI reads or writes goes through this module. It keeps the demo data in memory,
 * mirrors it to localStorage, and notifies React through useSyncExternalStore.
 * When the Laravel REST API exists, replace the bodies of `db.*` with HTTP calls
 * (see src/services/api.ts for the resource-shaped facade the pages can migrate to).
 */
import { useSyncExternalStore } from "react";
import { seed } from "@/data/mock/seed";
import type { CollectionKey, Db, Item, User } from "@/types";
import { nowIso, uid } from "@/utils/format";
import { ROLE_LABEL } from "@/utils/roles";

const STORAGE_KEY = "desanusa-db-v1";

let state: Db = seed;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...seed, ...(JSON.parse(raw) as Partial<Db>) };
  } catch {
    state = seed;
  }
}

function commit(next: Db) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: keep working in memory.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): Db {
  load();
  return state;
}

const getServerSnapshot = (): Db => seed;

const AUDIT_LABEL: Partial<Record<CollectionKey, string>> = {
  users: "Pengguna",
  villages: "Desa",
  tourism: "Wisata",
  umkm: "UMKM",
  contentSubmissions: "Pengajuan konten",
  products: "Produk",
  potentials: "Potensi",
  opportunities: "Peluang",
  proposals: "Proposal",
  projects: "Proyek",
  reports: "Laporan",
  news: "Berita",
  events: "Agenda",
  gallery: "Galeri",
  staff: "Staf",
  categories: "Kategori",
  regions: "Wilayah",
  rolePermissions: "Peran",
  meetings: "Pertemuan",
};

function labelOf(item: object): string {
  const r = item as Record<string, unknown>;
  return String(r["title"] ?? r["name"] ?? r["label"] ?? r["id"] ?? "");
}

function audit(s: Db, action: string, key: CollectionKey, item: object): Db {
  const label = AUDIT_LABEL[key];
  if (!label) return s;
  const user = s.users.find((u) => u.id === s.sessionUserId);
  return {
    ...s,
    auditLogs: [
      {
        id: uid("al"),
        date: nowIso(),
        userName: user?.name ?? "Pengunjung",
        role: user ? ROLE_LABEL[user.role] : "Publik",
        action,
        target: `${label}: ${labelOf(item)}`,
      },
      ...s.auditLogs,
    ].slice(0, 200),
  };
}

export const db = {
  get: getSnapshot,

  list<K extends CollectionKey>(key: K): Db[K] {
    return getSnapshot()[key];
  },

  find<K extends CollectionKey>(key: K, id: string): Item<K> | undefined {
    return (getSnapshot()[key] as Item<K>[]).find((x) => x.id === id);
  },

  create<K extends CollectionKey>(key: K, item: Item<K>): Item<K> {
    const s = getSnapshot();
    commit(audit({ ...s, [key]: [item, ...(s[key] as Item<K>[])] }, "Membuat", key, item));
    return item;
  },

  update<K extends CollectionKey>(key: K, id: string, patch: Partial<Item<K>>) {
    const s = getSnapshot();
    let changed: Item<K> | undefined;
    const next = (s[key] as Item<K>[]).map((x) => {
      if (x.id !== id) return x;
      changed = { ...x, ...patch };
      return changed;
    });
    if (!changed) return;
    commit(audit({ ...s, [key]: next }, "Mengubah", key, changed));
  },

  remove<K extends CollectionKey>(key: K, id: string) {
    const s = getSnapshot();
    const target = (s[key] as Item<K>[]).find((x) => x.id === id);
    if (!target) return;
    commit(
      audit(
        { ...s, [key]: (s[key] as Item<K>[]).filter((x) => x.id !== id) },
        "Menghapus",
        key,
        target,
      ),
    );
  },

  /** Replace top-level values (session, settings). */
  set(patch: Partial<Db>) {
    commit({ ...getSnapshot(), ...patch });
  },

  /** Send an in-app notification to every user matching the filter. */
  notify(match: (u: User) => boolean, n: { title: string; text: string; link?: string }) {
    const s = getSnapshot();
    const fresh = s.users.filter(match).map((u) => ({
      id: uid("nf"),
      userId: u.id,
      title: n.title,
      text: n.text,
      date: nowIso(),
      read: false,
      ...(n.link ? { link: n.link } : {}),
    }));
    if (fresh.length) commit({ ...s, notifications: [...fresh, ...s.notifications] });
  },

  reset() {
    commit({ ...seed });
  },
};

/** Subscribe a component to the whole store. */
export function useDb(): Db {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Subscribe a component to one collection. */
export function useCollection<K extends CollectionKey>(key: K): Db[K] {
  return useDb()[key];
}
