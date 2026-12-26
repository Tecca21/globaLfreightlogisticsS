require('dotenv').config();
const { PORT } = require('./config');
const { initDatabase } = require('./db');
const { createApp } = require('./app');

async function startServer() {
  await initDatabase();
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`\n================================================`);
    console.log(`  GLOBAL FREIGHT LOGISTICS`);
    console.log(`  Delivering Beyond Boundaries.`);
    console.log(`  Server running at: http://localhost:${PORT}`);
    console.log(`  Admin Portal:      http://localhost:${PORT}/admin`);
    console.log(`================================================\n`);
  });
}

startServer().catch((err) => {
  console.error('[GFL] Failed to start server:', err);
  process.exit(1);
});
