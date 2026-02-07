const mysql = require('mysql2/promise');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

async function testAndFixPassword() {
  let connection;
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'parkir_db',
    });

    console.log('✅ Database connected');

    // 1. Check current passwords
    console.log('\n📋 Current passwords in database:');
    const [users] = await connection.execute('SELECT username, password FROM tb_user');
    users.forEach(user => {
      console.log(`  - ${user.username}: ${user.password}`);
    });

    // 2. Generate new hash for password123
    const newPassword = 'password123';
    const saltRounds = 10;
    const newHash = await bcryptjs.hash(newPassword, saltRounds);
    console.log(`\n🔐 New password hash for "password123":\n  ${newHash}`);

    // 3. Update all users with new password hash
    console.log('\n⏳ Updating passwords in database...');
    const updateQuery = 'UPDATE tb_user SET password = ? WHERE username IN (?, ?, ?)';
    const result = await connection.execute(updateQuery, [newHash, 'admin', 'petugas', 'owner']);
    console.log(`✅ Updated ${result[0].affectedRows} users`);

    // 4. Verify update and test bcryptjs.compare
    console.log('\n🔍 Verifying password update:');
    const [updatedUsers] = await connection.execute('SELECT username, password FROM tb_user WHERE username IN (?, ?, ?)', ['admin', 'petugas', 'owner']);
    
    for (const user of updatedUsers) {
      const isMatch = await bcryptjs.compare(newPassword, user.password);
      console.log(`  ${user.username}: ${isMatch ? '✅ Password match' : '❌ Password mismatch'}`);
    }

    console.log('\n✨ Password fix completed!');
    console.log('Try login with:');
    console.log('  Username: admin (or petugas, owner)');
    console.log('  Password: password123');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testAndFixPassword();
