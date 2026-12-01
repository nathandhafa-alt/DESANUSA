import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

/** One dashboard page. `key` is the URL segment: /dashboard/<key> and /dashboard/<key>/<id>. */
export interface MenuItem {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Sidebar section heading. */
  group?: string;
  component: ComponentType;
  /** Rendered at /dashboard/<key>/<id>. */
  detail?: ComponentType<{ id: string }>;
  /** Reachable by URL but not listed in the sidebar. */
  hidden?: boolean;
}
