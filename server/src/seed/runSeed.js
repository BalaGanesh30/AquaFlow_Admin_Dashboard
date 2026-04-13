import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { seedDatabase } from "./seedData.js";

try {
  await connectDatabase();
  await seedDatabase({ reset: true });
  await mongoose.disconnect();
  console.log("AquaFlow demo data seeded successfully.");
} catch (error) {
  console.error("Failed to seed AquaFlow data:", error.message);
  await mongoose.disconnect();
  process.exit(1);
}
