// Domain types for DESANUSA. They mirror the shape a future Laravel REST API would return.

export type Role =
  "masyarakat" | "umkm" | "mitra" | "desa" | "kecamatan" | "kabupaten" | "provinsi" | "super";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone: string;
  villageId?: string;
  district?: string;
  regency?: string;
  org?: string;
  bio?: string;
  active: boolean;
  mustChangePassword?: boolean;
}

export interface Village {
  id: string;
  slug: string;
  name: string;
  regency: string;
  district: string;
  tagline: string;
  description: string;
  history: string;
  vision: string;
  mission: string[];
  geography: string;
  boundaries: { utara: string; selatan: string; timur: string; barat: string };
  area: string;
  altitude: string;
  population: number;
  households: number;
  demographics: { label: string; value: number }[];
  facilities: { name: string; count: number }[];
  government: { role: string; name: string }[];
  image: string;
  gallery: string[];
  lat: number;
  lng: number;
  categories: string[];
  hasTourism: boolean;
  address: string;
  mapsUrl?: string;
  phone: string;
  email: string;
  connected?: boolean;
  social: { instagram: string; facebook: string; youtube: string };
  featured: boolean;
}

export interface Tourism {
  id: string;
  villageId: string;
  name: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  hours: string;
  ticket: string;
  facilities: string[];
  accessibility: string;
  lat: number;
  lng: number;
  featured: boolean;
}

export interface Umkm {
  id: string;
  villageId: string;
  ownerId?: string;
  name: string;
  category: string;
  description: string;
  image: string;
  address: string;
  whatsapp: string;
  owner: string;
  since: number;
  lat: number;
  lng: number;
}

export interface TourismSubmissionData {
  name: string;
  category: string;
  description: string;
  image: string;
  hours: string;
  ticket: string;
  facilities: string[];
  accessibility: string;
}

export interface UmkmSubmissionData {
  name: string;
  category: string;
  description: string;
  image: string;
  address: string;
  whatsapp: string;
  owner: string;
  since: number;
}

export type ContentSubmissionStatus = "menunggu-provinsi" | "disetujui" | "ditolak";

export type ContentSubmissionOperation = "create" | "update" | "delete";

export interface ContentSubmissionHistory {
  status: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  note: string;
  date: string;
}

interface ContentSubmissionBase {
  id: string;
  villageId: string;
  submittedBy: string;
  submitterName: string;
  operation: ContentSubmissionOperation;
  targetId: string;
  requestNote: string;
  status: ContentSubmissionStatus;
  createdAt: string;
  updatedAt: string;
  history: ContentSubmissionHistory[];
}

export type ContentSubmission = ContentSubmissionBase &
  ({ kind: "wisata"; data: TourismSubmissionData } | { kind: "umkm"; data: UmkmSubmissionData });

export interface Product {
  id: string;
  umkmId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sold: number;
  description: string;
  image: string;
}

export interface Potential {
  id: string;
  villageId: string;
  title: string;
  category: string;
  description: string;
  image: string;
  location: string;
  condition: string;
  development: string;
  needs: string;
}

export type OpportunityStatus = "Terbuka" | "Dalam Proses" | "Ditutup";

export interface Opportunity {
  id: string;
  villageId: string;
  title: string;
  category: string;
  cooperation: string;
  description: string;
  image: string;
  value: string;
  conditions: string;
  development: string;
  needs: string[];
  benefits: string[];
  partnership: string;
  documents: string[];
  status: OpportunityStatus;
}

export type ProposalStatus = "Diajukan" | "Ditinjau" | "Diskusi" | "Disetujui" | "Ditolak";

export interface HistoryEntry {
  status: string;
  date: string;
  note: string;
}

export interface Proposal {
  id: string;
  opportunityId: string;
  villageId: string;
  partnerId: string;
  partnerName: string;
  org: string;
  title: string;
  summary: string;
  budget: string;
  duration: string;
  attachments: string[];
  status: ProposalStatus;
  createdAt: string;
  history: HistoryEntry[];
}

export interface Message {
  id: string;
  proposalId: string;
  senderId: string;
  senderName: string;
  text: string;
  attachment?: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  proposalId: string;
  title: string;
  date: string;
  time: string;
  place: string;
  note: string;
  status: "Diusulkan" | "Dikonfirmasi" | "Selesai";
  createdBy: string;
}

export interface Project {
  id: string;
  proposalId: string;
  villageId: string;
  partnerId: string;
  name: string;
  stage: string;
  progress: number;
  startDate: string;
  endDate: string;
  milestones: { title: string; done: boolean }[];
  updates: { date: string; text: string }[];
}

export type ReportStatus = "Diterima" | "Diproses" | "Selesai" | "Ditolak";

export interface Report {
  id: string;
  userId: string;
  userName: string;
  villageId: string;
  type: "Pengaduan" | "Aspirasi";
  title: string;
  category: string;
  description: string;
  location: string;
  status: ReportStatus;
  response: string;
  createdAt: string;
  history: HistoryEntry[];
}

export interface News {
  id: string;
  villageId: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  date: string;
  featured: boolean;
}

export interface EventItem {
  id: string;
  villageId: string;
  title: string;
  category: string;
  date: string;
  place: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  villageId: string;
  title: string;
  image: string;
}

export interface Staff {
  id: string;
  villageId: string;
  name: string;
  position: string;
  phone: string;
  status: "Aktif" | "Cuti" | "Nonaktif";
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  text: string;
  date: string;
  read: boolean;
  link?: string;
}

export interface AuditLog {
  id: string;
  date: string;
  userName: string;
  role: string;
  action: string;
  target: string;
}

export interface Category {
  id: string;
  group: string;
  name: string;
  description: string;
}

export interface Region {
  id: string;
  level: "Provinsi" | "Kabupaten/Kota" | "Kecamatan";
  name: string;
  parent: string;
  head: string;
  lat: number;
  lng: number;
}

export interface RolePermission {
  id: string;
  role: Role;
  label: string;
  description: string;
  permissions: string[];
}

export interface Inquiry {
  id: string;
  villageId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface Settings {
  platformName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  registrationOpen: boolean;
  maintenance: boolean;
  proposalReviewDays: number;
}

export interface Db {
  sessionUserId: string | null;
  users: User[];
  villages: Village[];
  tourism: Tourism[];
  umkm: Umkm[];
  contentSubmissions: ContentSubmission[];
  products: Product[];
  potentials: Potential[];
  opportunities: Opportunity[];
  proposals: Proposal[];
  messages: Message[];
  meetings: Meeting[];
  projects: Project[];
  reports: Report[];
  news: News[];
  events: EventItem[];
  gallery: GalleryItem[];
  staff: Staff[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  categories: Category[];
  regions: Region[];
  rolePermissions: RolePermission[];
  inquiries: Inquiry[];
  settings: Settings;
}

/** Keys of Db whose value is an array of records with an id. */
export type CollectionKey = {
  [K in keyof Db]: Db[K] extends { id: string }[] ? K : never;
}[keyof Db];

export type Item<K extends CollectionKey> = Db[K][number];
