import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { graphql } from "graphql";

const typeDefs = `#graphql
  type Query {
    greet(name: String!, city:String!): String!
  }
`;

const resolvers = {
  Query: {
    // Add hello resolver here
    greet: (parent, args: { name: string; city: string }) => {
      // Access the name from args
      const name = args.name;
      const city = args.city;
      return `Hello ${name} from ${city}!`;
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
