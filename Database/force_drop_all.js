/**
 * Force Drop ALL Tables with CASCADE
 * This bypasses foreign key constraints
 */

const { sequelize } = require('./src/config/database');

async function forceDropAll() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    console.log('🗑️  Getting all table names...');
    const [tables] = await sequelize.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
    `);

    console.log(`Found ${tables.length} tables to drop`);

    // Drop SequelizeMeta first to clear migration history
    console.log('🗑️  Dropping SequelizeMeta...');
    await sequelize.query('DROP TABLE IF EXISTS "SequelizeMeta" CASCADE');

    // Drop all tables with CASCADE to ignore foreign keys
    for (const { tablename } of tables) {
      console.log(`🗑️  Dropping table: ${tablename}`);
      await sequelize.query(`DROP TABLE IF EXISTS "${tablename}" CASCADE`);
    }

    console.log('\n✅ All tables dropped successfully!');
    console.log('📝 Now run: npm run migrate');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

forceDropAll();
