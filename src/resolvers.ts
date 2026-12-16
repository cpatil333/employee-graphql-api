import "dotenv/config";
import { type PrismaClient, Prisma } from "./generated/prisma/client.js";
import { DateTimeResolver } from "graphql-scalars";
import { GraphQLError } from "graphql";

// Add here
//console.log(DateTimeResolver.parseLiteral.toString());
type Context = {
  prisma: PrismaClient;
};

export const resolvers = {
  DateTime: DateTimeResolver,
  Query: {
    employees: async (
      parent: unknown,
      args: { joinedAfter?: Date },
      context: Context,
    ) => {
      return await context.prisma.employee.findMany({
        where: {
          ...(args.joinedAfter && {
            joinedAt: {
              gt: args.joinedAfter,
            },
          }),
        },
      });
    },

    employee: async (
      parent,
      args: { employeeId: string },
      context: Context,
    ) => {
      try {
        const employee = await context.prisma.employee.findUnique({
          where: {
            id: Number(args.employeeId),
          },
        });

        if (!employee) {
          throw new GraphQLError("Employee not found!", {
            extensions: {
              code: "EMPLOYEE_NOT_FOUND",
            },
          });
        }
        return employee;
      } catch (error) {
        throw error;
      }
    },

    currentDate: () => {
      return new Date();
    },
  },
  Mutation: {
    createEmployee: async (
      parent: unknown,
      args: {
        input: {
          name: string;
          email: string;
          salary: number;
          status?: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
        };
      },
      context: Context,
    ) => {
      try {
        // Existing Prisma create query
        return await context.prisma.employee.create({
          data: {
            ...args.input,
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
        input: {
          name?: string;
          email?: string;
          salary?: number;
          status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
        };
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
          ...(args.input.name !== undefined && { name: args.input.name }),
          ...(args.input.email !== undefined && { email: args.input.email }),
          ...(args.input.salary !== undefined && { salary: args.input.salary }),
          ...(args.input.status !== undefined && { status: args.input.status }),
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
