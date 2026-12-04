import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBZsmDl7qX-_T5gR6ji7Kr6xWdauLwO4ug',
  authDomain: 'cookmateai-ba9b6.firebaseapp.com',
  projectId: 'cookmateai-ba9b6',
  storageBucket: 'cookmateai-ba9b6.firebasestorage.app',
  messagingSenderId: '255495115163',
  appId: '1:255495115163:web:8ecb26a3d7f392021b513e',
  measurementId: 'G-FF3Y3YDEKB'
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
