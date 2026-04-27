import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Prisma v7 nécessite un adapter explicite pour se connecter à la DB.
const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });

// Singleton pattern : évite de créer plusieurs instances de PrismaClient en dev
// (Next.js recharge les modules à chaud, ce qui créerait une nouvelle connexion à chaque fois)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
