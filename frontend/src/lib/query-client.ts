import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: (count, error) =>
        !(
          isAxiosError(error) &&
          (error.response?.status ?? 0) >= 400 &&
          (error.response?.status ?? 0) < 500
        ) && count < 2,
    },
    mutations: { retry: false },
  },
});
