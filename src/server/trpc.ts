import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { prisma } from "@/lib/prisma";

export function createTRPCContext() {
  return { prisma };
}

export type TRPCContext = ReturnType<typeof createTRPCContext>;


const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const loggerMiddleware = t.middleware(async ({ path, type, next }) => {
  const start = Date.now();
  const result = await next();
  const duration = Date.now() - start;
  console.log(`[tRPC] ${type} '${path}' — ${duration}ms`);
  return result;
});

export const loggedProcedure = publicProcedure.use(loggerMiddleware);
