/**
 * Script to fix tests table if it exists partially
 * Run: node fix_tests_table.js
 */
const { sequelize } = require('./src/config/database');

async function fixTestsTable() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Check if tests table exists
    const [results] = await sequelize.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'tests'
      );
    `);

    const tableExists = results[0].exists;

    if (tableExists) {
      console.log('⚠️  Tests table exists, dropping it...');
      
      // Drop foreign key constraint if exists
      try {
        await sequelize.query('ALTER TABLE tests DROP CONSTRAINT IF EXISTS tests_job_id_fkey;');
        console.log('✅ Dropped foreign key constraint');
      } catch (e) {
        console.log('ℹ️  No foreign key to drop');
      }

      // Drop index if exists
      try {
        await sequelize.query('DROP INDEX IF EXISTS idx_tests_job_id;');
        console.log('✅ Dropped index');
      } catch (e) {
        console.log('ℹ️  No index to drop');
      }

      // Drop table
      await sequelize.query('DROP TABLE IF EXISTS tests CASCADE;');
      console.log('✅ Dropped tests table');
    } else {
      console.log('ℹ️  Tests table does not exist');
    }

    console.log('✅ Fix complete! You can now run: npm run migrate');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixTestsTable();

