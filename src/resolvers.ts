import "dotenv/config";
import { type PrismaClient, Prisma } from "./generated/prisma/client.js";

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
  Mutation: {
    createEmployee: async (
      parent: unknown,
      args: { name: string; email: string; salary: number },
      context: Context,
    ) => {
      try {
        // Existing Prisma create query
        return await context.prisma.employee.create({
          data: {
            name: args.name,
            email: args.email,
            salary: args.salary,
          },
        });
      } catch (error) {
        // Handle the error here
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          throw new Error("An employee with this email already exist!");
        }
        throw error;
      }
    },
    updateEmployee: async (
      parent: unknown,
      args: {
        employeeId: string;
        name?: string;
        email?: string;
        salary?: number;
      },
      context: Context,
    ) => {
      try {
        const existEmployee = await context.prisma.employee.findUnique({
          where: {
            id: Number(args.employeeId),
          },
        });

        if (!existEmployee) {
          throw new Error("Employee does not exist");
        }

        const updateData = {
          ...(args.name !== undefined && { name: args.name }),
          ...(args.email !== undefined && { email: args.email }),
          ...(args.salary !== undefined && { salary: args.salary }),
        };

        return await context.prisma.employee.update({
          where: {
            id: Number(args.employeeId),
          },

          data: updateData,
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2025"
        ) {
          throw new Error("Employee does not exist");
        }
        throw error;
      }
    },

    deleteEmployee: async (
      parent: unknown,
      args: { employeeId: string },
      context: Context,
    ) => {
      try {
        const existEmployee = await context.prisma.employee.findUnique({
          where: {
            id: Number(args.employeeId),
          },
        });

        if (!existEmployee) {
          throw new Error("Employee does not exist");
        }

        return await context.prisma.employee.delete({
          where: {
            id: Number(args.employeeId),
          },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2025"
        ) {
          throw new Error("Employee does not exist");
        }
        throw error;
      }
    },
  },
};
