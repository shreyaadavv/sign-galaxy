import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed.js';

const PORT = Number(process.env.PORT || 4000);

async function start() {
  await connectDB();
  await seedDatabase();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Sign Galaxy server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
