# 📖 BACA INI DULU! - PANDUAN SINGKAT

## ⏱️ 5 MENIT UNTUK MEMULAI

---

## STEP 1️⃣: DATABASE (2 menit)

### ✅ Pastikan XAMPP sudah jalan
- Buka XAMPP Control Panel
- Klik "Start" untuk MySQL (warna hijau = OK)

### ✅ Import database
1. Buka: **http://localhost/phpmyadmin**
2. Login: root (tanpa password)
3. Klik tab **"Import"**
4. Pilih file: **setup_database.sql**
5. Klik **"Go"**

✅ **Database siap!** Database `parkir_db` dibuat dengan 6 tables + sample data.

---

## STEP 2️⃣: BACKEND (1 menit)

```bash
cd d:\parkir-project\backend
npm install
npm start
```

**Tunggu sampai muncul:**
```
✅ Database connected successfully
🚀 Server running on http://localhost:5000
```

📌 **Jangan tutup terminal ini!**

---

## STEP 3️⃣: FRONTEND (1 menit)

**Buka Terminal BARU:**

```bash
cd d:\parkir-project\frontend
npm install
npm run dev
```

**Tunggu sampai muncul:**
```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

📌 **Jangan tutup terminal ini!**

---

## STEP 4️⃣: LOGIN & TEST (1 menit)

### Buka browser: **http://localhost:3000**

### Login:
- Username: **admin**
- Password: **password123**

### Anda akan melihat:
- Dashboard dengan statistik
- Sidebar dengan menu
- Data dari database

✅ **Selesai!** Sistem Parkir siap digunakan!

---

## 📋 3 AKUN UNTUK TESTING

| Role | Username | Password | Akses |
|------|----------|----------|-------|
| 👨‍💼 Admin | admin | password123 | Kelola semua data |
| 👨‍💼 Petugas | petugas | password123 | Kelola transaksi |
| 👨‍💼 Owner | owner | password123 | Lihat laporan |

**Coba semua 3 akun untuk lihat perbedaan dashboard!**

---

## 🆘 ADA ERROR?

### Error: "Database not found"
→ Belum import setup_database.sql

### Error: "ECONNREFUSED 127.0.0.1:3306"
→ MySQL tidak running, buka XAMPP

### Error: "Port already in use"
→ Ada app lain gunakan port, tutup atau restart

### Error: "npm: command not found"
→ Node.js belum terinstall, download dari nodejs.org

### Lainnya?
→ Baca **FAQ.md** di folder project

---

## 📚 DOKUMENTASI PENTING

| File | Untuk Apa |
|------|-----------|
| **QUICK_START.md** | Overview lengkap |
| **SETUP_COMPLETE.md** | Setup detail |
| **FAQ.md** | Jawaban pertanyaan |
| **ARCHITECTURE.md** | Bagaimana sistem bekerja |
| **IMPLEMENTATION_CHECKLIST.md** | Verifikasi |

---

## 🎉 SELESAI!

Jika berhasil login, berarti **sistem sudah berfungsi 100%!**

### Next steps:
1. ✅ Explore semua fitur
2. ✅ Test CRUD operations
3. ✅ Baca dokumentasi lengkap
4. ✅ Customize sesuai kebutuhan

---

**Butuh bantuan lagi?** 👉 Baca **FAQ.md**

**Happy coding! 🚀**
