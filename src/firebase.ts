// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAKrfG5EgqeK0p0YCmsB0Fohe9cDcuBxco',
  authDomain: 'notas-31536.firebaseapp.com',
  projectId: 'notas-31536',
  storageBucket: 'notas-31536.appspot.com',
  messagingSenderId: '588524595344',
  appId: '1:588524595344:web:b84ea2b000a3b5b86f1015',
  measurementId: 'G-QZHZR110EL',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
