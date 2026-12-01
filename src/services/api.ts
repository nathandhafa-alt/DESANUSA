/**
 * Resource-shaped service facade.
 *
 * Pages should treat these as the application's API. Today each call resolves from the local
 * store; when the Laravel REST API is ready, swap the implementations for fetch calls
 * (e.g. GET /api/villages, POST /api/proposals) without touching the UI.
 */
import { db } from "./store";
import type { CollectionKey, Item } from "@/types";

function resource<K extends CollectionKey>(key: K) {
  return {
    list: async () => db.list(key),
    get: async (id: string) => db.find(key, id),
    create: async (item: Item<K>) => db.create(key, item),
    update: async (id: string, patch: Partial<Item<K>>) => db.update(key, id, patch),
    remove: async (id: string) => db.remove(key, id),
  };
}

export const api = {
  villages: resource("villages"),
  tourism: resource("tourism"),
  umkm: resource("umkm"),
  products: resource("products"),
  potentials: resource("potentials"),
  opportunities: resource("opportunities"),
  proposals: resource("proposals"),
  messages: resource("messages"),
  meetings: resource("meetings"),
  projects: resource("projects"),
  reports: resource("reports"),
  news: resource("news"),
  events: resource("events"),
  users: resource("users"),
};
