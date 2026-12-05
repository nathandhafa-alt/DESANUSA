import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { notificationService, type ApiNotification } from "@/services/notificationService";

const REFRESH_EVENT = "desanusa:notifications-changed";

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      setError("");
      return;
    }

    setLoading(true);
    setError("");
    try {
      setNotifications(await notificationService.list());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Notifikasi tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
    const handleRefresh = () => void refresh();
    window.addEventListener(REFRESH_EVENT, handleRefresh);
    const timer = window.setInterval(() => void refresh(), 60_000);
    return () => {
      window.removeEventListener(REFRESH_EVENT, handleRefresh);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const markRead = useCallback(async (id: string) => {
    await notificationService.markRead(id);
    window.dispatchEvent(new Event(REFRESH_EVENT));
  }, []);

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead();
    window.dispatchEvent(new Event(REFRESH_EVENT));
  }, []);

  const remove = useCallback(async (id: string) => {
    await notificationService.remove(id);
    window.dispatchEvent(new Event(REFRESH_EVENT));
  }, []);

  return {
    notifications,
    unreadCount: notifications.filter((notification) => !notification.read).length,
    loading,
    error,
    refresh,
    markRead,
    markAllRead,
    remove,
  };
}
