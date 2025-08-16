
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCMaFpQKEdw6ybZeN2-vS3LwttInyQtkhI",
  authDomain: "bromet-social.firebaseapp.com",
  projectId: "bromet-social",
  storageBucket: "bromet-social.firebasestorage.app",
  messagingSenderId: "576069892073",
  appId: "1:576069892073:web:85e9c398b0bbf66f027d78",
};


// Initialize Firebase
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
