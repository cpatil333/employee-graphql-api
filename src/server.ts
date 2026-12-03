import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

const typeDefs = `#graphql
 type Department {
    id:ID!
    name:String!
    employees(departmentId: ID, minSalary: Int, maxSalary:Int): [Employee!]!
  }

  type Employee {
    id: ID!
    name: String!
    email: String!
    salary: Int!
    department: Department!
  }

  type Query {
    employee(id: ID!): Employee
    employees(departmentId: ID, minSalary: Int, maxSalary: Int): [Employee!]!
    departments: [Department!]!
    employeesByDepartment(department: String!): [Employee!]
    departmentEmployees(departmentId:ID!):[Employee!]!
    employeesByMinimumSalary(minSalary: Int!): [Employee!]!
  }
`;

const departments = [
  { id: 1, name: "IT" },
  { id: 2, name: "HR" },
];

const employees = [
  {
    id: 1,
    name: "Rahul",
    email: "rahul@company.com",
    salary: 75000,
    departmentId: 1,
  },
  {
    id: 2,
    name: "Mohan",
    email: "mohan@company.com",
    salary: 55000,
    departmentId: 2,
  },
  {
    id: 3,
    name: "Priya",
    email: "priya@company.com",
    salary: 60000,
    departmentId: 1,
  },
];

const resolvers = {
  Query: {
    employees: (
      parent,
      args: {
        departmentId?: string;
        minSalary?: number;
        maxSalary?: number;
      },
      context,
      info,
    ) => {
      return employees.filter(
        (emp) =>
          (args.departmentId === undefined ||
            emp.departmentId === Number(args.departmentId)) &&
          (args.minSalary === undefined || emp.salary >= args.minSalary) &&
          (args.maxSalary === undefined || emp.salary <= args.maxSalary),
      );
    },

    departments: () => {
      const department = [
        {
          id: 1,
          name: "IT",
        },
        {
          id: 2,
          name: "HR",
        },
      ];
      return department;
    },

    employeesByDepartment: (parent, args: { department: string }) => {
      const employees = [
        {
          id: 1,
          name: "Rahul",
          email: "rahul@company.com",
          salary: 75000,
          department: "IT",
        },
        {
          id: 2,
          name: "Mohan",
          email: "mohan@company.com",
          salary: 55000,
          department: "HR",
        },
        {
          id: 3,
          name: "Priya",
          email: "priya@company.com",
          salary: 60000,
          department: "IT",
        },
      ];

      const filterEmployees = employees.filter(
        (emp) => emp.department === args.department,
      );
      return filterEmployees;
    },

    departmentEmployees: (
      parent,
      args: { departmentId: String },
      context,
      info,
    ) => {
      console.log("Parent:", parent);
      console.log("Arguments:", args);
      console.log("Context:", context);
      console.log("Field Name:", info.fieldName);

      const filterEmployees = employees.filter(
        (emp) => emp.departmentId === Number(args.departmentId),
      );

      return filterEmployees;
    },

    employeesByMinimumSalary: (parent, args: { minSalary: String }) => {
      const filteredEmployee = employees.filter(
        (emp) => emp.salary === Number(args.minSalary),
      );

      return filteredEmployee;
    },
  },

  Employee: {
    department: (parent) => {
      return departments.find((dept) => dept.id === parent.departmentId);
    },
  },

  Department: {
    employees: (
      parent,
      args: { departmentId?: string; minSalary?: number; maxSalary?: number },
      context,
      info,
    ) => {
      return employees.filter(
        (emp) =>
          (args.departmentId === undefined ||
            emp.departmentId === Number(args.departmentId)) &&
          (args.minSalary === undefined || emp.salary >= args.minSalary) &&
          (args.maxSalary === undefined || emp.salary <= args.maxSalary),
      );
    },
  },
};

const server = new ApolloServer({
  // Add your configuration here
  typeDefs,
  resolvers,
});

async function main() {
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
    context: async () => ({ company: "ABC Technologies" }),
  });

  console.log(`Server ready at ${url}`);
}

//calling main function
main();
