const axios = require('axios');

async function testDashboardEndpoints() {
  try {
    // 1. Login dulu
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    console.log('✅ Login berhasil, token:', token.substring(0, 20) + '...');

    // 2. Test semua endpoint dengan token
    const endpoints = [
      { name: 'Users', url: 'http://localhost:5000/api/users' },
      { name: 'Tarif', url: 'http://localhost:5000/api/tarif' },
      { name: 'Area', url: 'http://localhost:5000/api/area' },
      { name: 'Vehicle', url: 'http://localhost:5000/api/vehicle' },
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await axios.get(endpoint.url, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log(`✅ ${endpoint.name}: ${response.data.data?.length || 0} items`);
      } catch (error) {
        console.error(`❌ ${endpoint.name}: ${error.response?.status || error.message}`);
        if (error.response?.data?.message) {
          console.error(`   Message: ${error.response.data.message}`);
        }
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testDashboardEndpoints();
