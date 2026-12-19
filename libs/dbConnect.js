import { MongoClient, ServerApiVersion } from "mongodb";

const { MONGODB_URI, MONGODB_DATABASE } = process.env;

const client = new MongoClient(MONGODB_URI, {
    serverApi: {
        // Ensures the connection instance we create has all the methods declared for v1.
        // So this can be upgraded to a newer version gracefully if needed.
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
});

try {
    // Connect the client to the MongoDB cluster
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db().command({ ping: 1 });
    console.log("Connected to MongoDB!");
} catch (err) {
    console.error(err);
}

export const db = client.db(MONGODB_DATABASE);