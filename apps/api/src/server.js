import app from './app.js';
import { env } from './config/env.js';
import { checkDbConnection } from './config/db.js';

async function startServer() {
  try {
    await checkDbConnection();
    console.log('✅ MySQL connection established');

    app.listen(env.port, () => {
      console.log(`🚀 LoadGame API listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server', error);
    process.exit(1);
  }
}

startServer();
