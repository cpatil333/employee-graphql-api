import "dotenv/config";
import type { PrismaClient } from "./generated/prisma/client.js";
import { prisma } from "./lib/prisma.js";

type Context = {
  prisma: PrismaClient;
};

export const resolvers = {
  Query: {
    employees: async (
      parent: unknown,
      args: Record<string, never>,
      context: Context,
    ) => {
      return await context.prisma.employee.findMany();
    },

    employee: async (
      parent,
      args: { employeeId: string },
      context: Context,
    ) => {
      return await context.prisma.employee.findUnique({
        where: {
          id: Number(args.employeeId),
        },
      });
    },
  },
};
