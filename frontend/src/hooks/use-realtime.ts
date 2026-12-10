import { useEffect, useState } from "react";
import { socket } from "@/lib/socket";
import { refreshAccessToken } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth.store";
import { invalidateTasks } from "@/features/tasks/hooks/use-tasks";


export function useRealtime() {

  const token = useAuthStore((s) => s.accessToken);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    let recovering = false;

    const recover = async () => {
      if (recovering || !active) return;
      recovering = true;
      try {
        await refreshAccessToken();
      } catch {
        /* HTTP layer handles session expiry; queries remain usable. */
      } finally {
        recovering = false;
      }
    };

    const onConnect = () => {
      setConnected(true);
      invalidateTasks();
    };

    const onDisconnect = (reason: string) => {
      setConnected(false);
      if (reason === "io server disconnect") void recover();
    };

    const onError = (
      error: Error & {
        data?: {
          code?: string;
        };
      },
    ) => {
      setConnected(false);
      if (
        ["ACCESS_TOKEN_EXPIRED", "SESSION_EXPIRED", "SESSION_NOT_FOUND"].includes(
          error.data?.code ?? "",
        )
      )
        void recover();
    };

    socket.auth = { token };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onError);
    socket.on("task:created", invalidateTasks);
    socket.on("task:updated", invalidateTasks);
    socket.on("task:deleted", invalidateTasks);
    socket.connect();

    return () => {
      active = false;
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onError);
      socket.off("task:created", invalidateTasks);
      socket.off("task:updated", invalidateTasks);
      socket.off("task:deleted", invalidateTasks);
      socket.disconnect()
    };

  }, [token]);
  return connected && Boolean(token);
}
