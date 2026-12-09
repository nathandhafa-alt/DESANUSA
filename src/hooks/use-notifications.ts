import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { notificationService, type ApiNotification } from "@/services/notificationService";

const REFRESH_EVENT = "desanusa:notifications-changed";

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const userId = user?.id;

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      setError("");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const result = await notificationService.list();
      if (requestId.current === currentRequestId) setNotifications(result);
    } catch (reason) {
      if (requestId.current === currentRequestId) {
        setError(reason instanceof Error ? reason.message : "Notifikasi tidak dapat dimuat.");
      }
    } finally {
      if (requestId.current === currentRequestId) setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
    const handleRefresh = () => void refresh();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener(REFRESH_EVENT, handleRefresh);
    window.addEventListener("focus", handleRefresh);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => {
      requestId.current += 1;
      window.removeEventListener(REFRESH_EVENT, handleRefresh);
      window.removeEventListener("focus", handleRefresh);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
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
