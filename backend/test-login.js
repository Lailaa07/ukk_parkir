const axios = require('axios');

async function testLogin() {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });

    console.log('✅ Login berhasil!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    console.log('\n✨ Token:', response.data.token);
  } catch (error) {
    console.error('❌ Login gagal');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();
