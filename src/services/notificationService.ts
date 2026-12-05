import { ApiException, apiFetch } from "@/lib/api";

export interface ApiNotification {
  id: string;
  title: string;
  message: string;
  link: string | null;
  created_at: string;
  read: boolean;
}

interface NotificationListResponse {
  success: boolean;
  data: ApiNotification[];
}

export const notificationService = {
  async list(): Promise<ApiNotification[]> {
    const response = await apiFetch<NotificationListResponse>("/notifications");
    if (!response.success || !Array.isArray(response.data)) {
      throw new ApiException("Server tidak mengembalikan notifikasi yang valid.", 502);
    }
    return response.data;
  },

  async markRead(id: string): Promise<void> {
    await apiFetch("/notifications/" + encodeURIComponent(id) + "/read", { method: "PATCH" });
  },

  async markAllRead(): Promise<void> {
    await apiFetch("/notifications/read-all", { method: "PATCH" });
  },

  async remove(id: string): Promise<void> {
    await apiFetch("/notifications/" + encodeURIComponent(id), { method: "DELETE" });
  },
};
