import { useEffect } from "react";
import { refreshAccessToken } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth.store";
import { AppRouter } from "@/routes/app-router";

export default function App() {

  useEffect(() => {
    if (useAuthStore.getState().status === "initializing")
      void refreshAccessToken().catch(() => undefined);
  }, []);

  return <AppRouter />;
}
