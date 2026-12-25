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
      args: { joinedAfter?: Date; page?: number; limit?: number },
      context: Context,
    ) => {
      const page = args.page ?? 1;

      if (page < 1) {
        throw new GraphQLError("Page must be greater than or equal to 1", {
          extensions: {
            code: "VALIDATION_ERROR",
          },
        });
      }

      const limit = args.limit ?? 10;

      if (limit < 1) {
        throw new GraphQLError("Limit must be greater than or equal to 1", {
          extensions: {
            code: "VALIDATION_ERROR",
          },
        });
      }

      if (limit > 100) {
        throw new GraphQLError("Limit cannot exceed 100!", {
          extensions: {
            code: "VALIDATION_ERROR",
          },
        });
      }

      const where = {
        ...(args.joinedAfter && {
          joinedAt: {
            gt: args.joinedAfter,
          },
        }),
      };

      const totalCount = await context.prisma.employee.count({
        where,
      });

      const totalPages = Math.ceil(totalCount / limit);

      const employees = await context.prisma.employee.findMany({
        where,
        orderBy: {
          id: "asc",
        },
        take: limit,
        skip: (page - 1) * limit,
      });

      return {
        employees,
        totalCount,
        totalPages,
      };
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
        console.error(error);

        if (error instanceof GraphQLError) {
          throw error;
        } else {
          throw new GraphQLError("Something went wrong!", {
            extensions: {
              code: "INTERNAL_SERVER_ERROR",
            },
          });
        }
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
      if (args.input.salary <= 0 || args.input.salary === 0) {
        throw new GraphQLError("Salary must be greater than zero!", {
          extensions: {
            code: "VALIDATION_ERROR",
          },
        });
      }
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
          throw new GraphQLError(
            "An employee with this email already exists!",
            {
              extensions: {
                code: "DUPLICATE_EMAIL",
              },
            },
          );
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
          status?: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
        };
      },
      context: Context,
    ) => {
      if (args.input.salary !== undefined && args.input.salary <= 0) {
        throw new GraphQLError("Salary must be greater than zero!", {
          extensions: {
            code: "VALIDATION_ERROR",
          },
        });
      }
      try {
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
          throw new GraphQLError("Employee does not exist!", {
            extensions: {
              code: "EMPLOYEE_NOT_FOUND",
            },
          });
        }

        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          throw new GraphQLError(
            "An employee with this email already exists!",
            {
              extensions: {
                code: "DUPLICATE_EMAIL",
              },
            },
          );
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
