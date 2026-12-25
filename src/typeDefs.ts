import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar DateTime

  enum EmployeeStatus {
    ACTIVE
    INACTIVE
    ON_LEAVE
  }

  type Employee {
    id: ID!
    name: String!
    email: String!
    salary: Int!
    status: EmployeeStatus!
    joinedAt: DateTime!
  }

  type EmployeePagination {
    employees: [Employee!]!
    totalCount: Int!
    totalPages: Int!
  }

  input CreateEmployeeInput {
    name: String!
    email: String!
    salary: Int!
    status: EmployeeStatus
  }

  input UpdateEmployeeInput {
    name: String
    email: String
    salary: Int
    status: EmployeeStatus
  }

  type Query {
    # employees(joinedAfter: DateTime): [Employee!]!
    employees(joinedAfter: DateTime, page: Int, limit: Int): EmployeePagination!
    employee(employeeId: ID): Employee
    currentDate: DateTime!
  }

  type Mutation {
    # createEmployee(name: String!, email: String!, salary: Int!): Employee!
    createEmployee(input: CreateEmployeeInput!): Employee!
    updateEmployee(employeeId: ID!, input: UpdateEmployeeInput!): Employee!
    deleteEmployee(employeeId: ID!): Employee!
  }
`;
