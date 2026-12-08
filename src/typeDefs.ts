import { gql } from "graphql-tag";

export const typeDefs = gql`
  type Employee {
    id: ID!
    name: String!
    email: String!
    salary: Int!
  }

  type Query {
    employees: [Employee!]!
    employee(employeeId: ID): Employee
  }
  type Mutation {
    createEmployee(name: String!, email: String!, salary: Int!): Employee!
    updateEmployee(
      employeeId: ID!
      name: String
      email: String
      salary: Int
    ): Employee!
    deleteEmployee(employeeId: ID!): Employee!
  }
`;
