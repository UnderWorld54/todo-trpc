import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { prisma } from "@/lib/prisma";

// Le context est partagé entre toutes les procedures d'une requête.
// On y place le client Prisma pour que chaque procedure puisse accéder à la DB.
export function createTRPCContext() {
  return { prisma };
}

export type TRPCContext = ReturnType<typeof createTRPCContext>;

// initTRPC ne s'appelle qu'une seule fois par application.
// superjson permet de sérialiser des types JS natifs (Date, Map, Set...) que JSON ne gère pas.
const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// Middleware pédagogique : log le nom, le type et la durée de chaque procedure
const loggerMiddleware = t.middleware(async ({ path, type, next }) => {
  const start = Date.now();
  const result = await next();
  const duration = Date.now() - start;
  console.log(`[tRPC] ${type} '${path}' — ${duration}ms`);
  return result;
});

// Procedure avec logging intégré — utilisée à la place de publicProcedure dans les routers
export const loggedProcedure = publicProcedure.use(loggerMiddleware);
