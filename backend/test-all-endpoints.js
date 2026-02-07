const axios = require('axios');

async function testAllEndpoints() {
  try {
    // 1. Login dulu
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    console.log('✅ Login berhasil\n');

    // 2. Test semua endpoint yang digunakan oleh frontend
    const endpoints = [
      // Dashboard
      { name: 'Users (Dashboard)', url: '/api/users', method: 'GET' },
      { name: 'Tarif (Dashboard)', url: '/api/tarif', method: 'GET' },
      { name: 'Area (Dashboard)', url: '/api/area', method: 'GET' },
      { name: 'Vehicle (Dashboard)', url: '/api/vehicle', method: 'GET' },
      { name: 'Transaction (Dashboard)', url: '/api/transaction', method: 'GET' },
      
      // CRUD Operations
      { name: 'Get User by ID', url: '/api/users/1', method: 'GET' },
      { name: 'Get Tarif by ID', url: '/api/tarif/1', method: 'GET' },
      { name: 'Get Area by ID', url: '/api/area/1', method: 'GET' },
      { name: 'Get Vehicle by ID', url: '/api/vehicle/1', method: 'GET' },
      { name: 'Get Transaction by ID', url: '/api/transaction/1', method: 'GET' },
      
      // Logs
      { name: 'Get Logs', url: '/api/log', method: 'GET' },
    ];

    console.log('📋 Testing all endpoints:\n');
    for (const endpoint of endpoints) {
      try {
        const response = await axios({
          method: endpoint.method,
          url: `http://localhost:5000${endpoint.url}`,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log(`✅ ${endpoint.name}`);
      } catch (error) {
        const status = error.response?.status || 'ERR';
        const message = error.response?.data?.message || error.message;
        console.log(`❌ ${endpoint.name} - ${status}: ${message}`);
      }
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAllEndpoints();
