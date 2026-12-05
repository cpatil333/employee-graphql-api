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
`;
