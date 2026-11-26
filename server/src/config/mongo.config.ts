import mongoose, { connect, disconnect, set } from "mongoose";

import env from "@constants/environment";

const { MONGODB_URI } = env.MONGODB;

/**
 * A helper function that establishes and verifies the MongoDB connection.
 *
 * Initializes the MongoDB connection using the configured URI and enables
 * automatic transaction session propagation through AsyncLocalStorage.
 *
 * Skips initialization if an active connection already exists. After
 * connecting, a ping command is executed to verify database connectivity.
 *
 * If the connection fails, the error is logged, the database connection
 * is closed, and the error is propagated to the caller.
 *
 * @returns A promise that resolves when the connection is established
 * and verified, or when an active connection already exists.
 *
 * @throws An error if the connection or connectivity verification fails.
 *
 * @example
 * await connectMongo();
 */
const connectMongo = async () => {
  if (mongoose.connection.readyState === 1) return;

  set("transactionAsyncLocalStorage", true);

  try {
    await connect(MONGODB_URI, {
      serverApi: {
        version: "1",
        strict: true,
        deprecationErrors: true,
      },
    });

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error();
    }

    await db.admin().command({
      ping: 1,
    });
  } catch (error) {
    console.error("\n---------------------------------");
    console.error("MONGODB ATLAS | CONNECTION FAILED");
    console.error("---------------------------------\n");

    await disconnect();
    throw error;
  }
};

export default connectMongo;
