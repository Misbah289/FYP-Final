/**
 * Reset Database and Run Fresh Migrations
 * This script drops all tables and runs migrations from scratch
 */

const { sequelize } = require('./src/config/database');

async function resetDatabase() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    console.log('🗑️  Dropping all tables...');
    await sequelize.drop();
    console.log('✅ All tables dropped');

    console.log('🔄 Syncing models...');
    await sequelize.sync({ force: true });
    console.log('✅ Models synced');

    console.log('\n✅ Database reset complete!');
    console.log('📝 Now run: npm run migrate');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetDatabase();
