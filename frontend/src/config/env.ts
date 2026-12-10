import { z } from "zod";
const env = z
  .object({
    VITE_API_URL: z.url(),
    VITE_SOCKET_URL: z.url(),
    VITE_APP_NAME: z.string().default("TaskSync"),
  })
  .parse(import.meta.env);
export const config = {
  apiUrl: env.VITE_API_URL,
  socketUrl: env.VITE_SOCKET_URL,
  appName: env.VITE_APP_NAME,
};
