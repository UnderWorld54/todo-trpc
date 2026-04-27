import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/routers/_app";

// createTRPCReact génère des hooks React typés (useQuery, useMutation...)
// à partir du seul *type* AppRouter — aucun code serveur n'est importé au runtime.
export const trpc = createTRPCReact<AppRouter>();
