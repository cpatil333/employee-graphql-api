import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { graphql } from "graphql";

const typeDefs = `#graphql
  type Employee {
    id: ID!
    name: String!
    email: String!
    salary: Int!
    department: String!
  }
  type Query {
    employee(id: ID!): Employee
    employees: [Employee]
    employeesByDepartment(department: String!): [Employee!]
  }
`;

const resolvers = {
  Query: {
    // Add hello resolver here
    employee: (parent, args: { id: string }) => {
      // Find employee using args.id
      const employee = {
        id: 1,
        name: "Rahul",
        email: "rahul@company.com",
        salary: 75000,
      };
      if (args.id === String(employee.id)) return employee;
      return null;
    },

    employees: () => {
      // Return your three employees here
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
      return employees;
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
  });
  console.log(`Server ready at ${url}`);
}

//calling main function
main();
