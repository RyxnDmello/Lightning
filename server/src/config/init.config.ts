import connectMongo from "@config/mongo.config";

/**
 * A helper function that initializes the application's required configurations.
 *
 * It ensures initialization completes before the application starts.
 *
 * - Establishes the MongoDB connection.
 *
 * @returns A promise that resolves when initialization is complete.
 *
 * @throws An error if any initialization operation fails.
 *
 * @example
 * await initialize();
 */
const initialize = async () => {
  await Promise.all([connectMongo()]);
};

export default initialize;
