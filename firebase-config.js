// Import the Firebase Admin SDK
import admin from 'firebase-admin';
import 'dotenv/config';

// Ambil kredensial dari environment variable
const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT;

if (!serviceAccountString) {
  throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set. Please check your .env file or Render configuration.');
}

// Parse string JSON menjadi objek
const serviceAccount = JSON.parse(serviceAccountString);

// Inisialisasi Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Ekspor Firestore database instance untuk digunakan di file lain
const db = admin.firestore();
export { db };
