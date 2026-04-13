import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { seedDatabase } from "./seed/seedData.js";

const port = process.env.PORT || 5000;

async function bootstrap() {
  await connectDatabase();
  await seedDatabase();

  app.listen(port, () => {
    console.log(`AquaFlow API running on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Unable to start AquaFlow API:", error.message);
  process.exit(1);
});
