const axios = require('axios');

async function run(){
  try{
    const login = await axios.post('http://localhost:5000/api/auth/login',{username:'petugas',password:'password123'});
    console.log('Login OK');
    const token = login.data.token;
    const body = { no_plat: 'B1234CD', jenis_kendaraan: 'MOTOR', area: 'A', waktu_masuk: new Date().toISOString().slice(0,19).replace('T',' ')};
    const res = await axios.post('http://localhost:5000/api/transaction', body, { headers: { Authorization: `Bearer ${token}`}});
    console.log('Create transaction response:', res.data);
  }catch(e){
    if(e.response) console.error('Error:', e.response.status, e.response.data);
    else console.error(e.message);
  }
}

run();
