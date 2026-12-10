import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { ApiEndpoints } from "@/constants/api-endpoints";
import { QueryKeys } from "@/constants/query-keys";
import { unwrap, type ApiSuccessResponse } from "@/types/api.types";
import type { TaskAnalytics } from "../types/analytics.types";


export function useAnalytics() {

  return useQuery({

    queryKey: QueryKeys.ANALYTICS.TASKS,
    queryFn: async ({ signal }) =>
      unwrap(
        (await api.get<ApiSuccessResponse<TaskAnalytics>>(ApiEndpoints.ANALYTICS.TASKS, { signal }))
          .data,
      ),
    refetchInterval: 60000,

  });
}
