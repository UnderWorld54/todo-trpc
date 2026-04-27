import { z } from "zod";
import { router, loggedProcedure } from "../trpc";

// Chaque procedure est typée de bout en bout : l'input Zod génère automatiquement
// le type TypeScript côté client, sans aucune génération de code.
export const todoRouter = router({
  getAll: loggedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.todo.findMany({
      orderBy: { createdAt: "desc" },
    });
  }),

  create: loggedProcedure
    .input(z.object({ title: z.string().min(1).max(200) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.todo.create({
        data: { title: input.title },
      });
    }),

  toggle: loggedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const todo = await ctx.prisma.todo.findUniqueOrThrow({
        where: { id: input.id },
      });
      return ctx.prisma.todo.update({
        where: { id: input.id },
        data: { completed: !todo.completed },
      });
    }),

  delete: loggedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.todo.delete({
        where: { id: input.id },
      });
    }),
});
