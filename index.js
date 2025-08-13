import express from 'express';
import cors from 'cors';
import { db } from './firebase-config.js';
import { collection, doc, setDoc, getDoc, serverTimestamp } from 'firebase-admin/firestore';

// Inisialisasi aplikasi Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Mengizinkan permintaan dari domain lain (frontend Anda)
app.use(express.json()); // Mem-parsing body permintaan sebagai JSON

/**
 * Fungsi untuk membuat token 6 digit yang unik.
 * Fungsi ini akan terus membuat token baru jika token yang ada sudah terpakai.
 */
async function generateUniqueToken() {
    let token;
    let isUnique = false;
    const tokensRef = collection(db, 'accessTokens');

    while (!isUnique) {
        // Buat nomor acak 6 digit
        token = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Cek apakah token sudah ada di database
        const tokenDoc = await getDoc(doc(tokensRef, token));
        if (!tokenDoc.exists()) {
            isUnique = true; // Jika tidak ada, token ini unik
        }
    }
    return token;
}

// === ENDPOINT UTAMA ===
// Endpoint ini yang akan dipanggil oleh sistem pembayaran Anda setelah transaksi berhasil.
app.post('/create-token', async (req, res) => {
    console.log('Menerima permintaan untuk membuat token...');

    try {
        // 1. Buat token yang dijamin unik
        const newToken = await generateUniqueToken();
        console.log(`Token unik dibuat: ${newToken}`);

        // 2. Simpan token ke Firestore
        const tokenDocRef = doc(db, 'accessTokens', newToken);
        await setDoc(tokenDocRef, { 
            createdAt: serverTimestamp(),
            status: 'unused' // Anda bisa menambahkan status atau info lain
        });
        console.log(`Token ${newToken} berhasil disimpan ke Firestore.`);

        // 3. Kirim kembali token yang baru dibuat sebagai response
        res.status(200).json({ 
            success: true, 
            token: newToken 
        });

    } catch (error) {
        console.error("Error saat membuat token:", error);
        res.status(500).json({ 
            success: false, 
            message: 'Terjadi kesalahan internal di server.' 
        });
    }
});

// Jalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});
