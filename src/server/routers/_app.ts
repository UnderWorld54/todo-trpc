import { router } from "../trpc";
import { todoRouter } from "./todo";

// Le router racine combine tous les sous-routers.
// Le type AppRouter est la seule chose que le client importe du serveur
// — c'est ce qui rend tRPC type-safe sans codegen.
export const appRouter = router({
  todo: todoRouter,
});

export type AppRouter = typeof appRouter;
