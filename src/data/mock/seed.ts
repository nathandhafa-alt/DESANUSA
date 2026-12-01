import type { Db } from "@/types";
import { events, news, opportunities, potentials, products, tourism, umkm } from "./content";
import { villages } from "./villages";
import {
  auditLogs,
  categories,
  gallery,
  meetings,
  messages,
  notifications,
  projects,
  proposals,
  regions,
  reports,
  rolePermissions,
  settings,
  staff,
  users,
} from "./workflow";

/** Initial demo data. Replaced by API responses once a backend exists. */
export const seed: Db = {
  sessionUserId: null,
  users,
  villages,
  tourism,
  umkm,
  contentSubmissions: [],
  products,
  potentials,
  opportunities,
  proposals,
  messages,
  meetings,
  projects,
  reports,
  news,
  events,
  gallery,
  staff,
  notifications,
  auditLogs,
  categories,
  regions,
  rolePermissions,
  inquiries: [],
  settings,
};
