const bcryptjs = require('bcryptjs');

// Hash password123 dengan bcryptjs
const password = 'password123';
const saltRounds = 10;

bcryptjs.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Hashed password:', hash);
    console.log('\nUse this command in phpMyAdmin:');
    console.log(`UPDATE tb_user SET password = '${hash}' WHERE username = 'admin';`);
    console.log(`UPDATE tb_user SET password = '${hash}' WHERE username = 'petugas';`);
    console.log(`UPDATE tb_user SET password = '${hash}' WHERE username = 'owner';`);
  }
});
