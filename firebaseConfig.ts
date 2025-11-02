// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCY_fdKm-XmRqjFniCtH-EQuiZ8mJGKScw",
  authDomain: "myapp-f7974.firebaseapp.com",
  projectId: "myapp-f7974",
  storageBucket: "myapp-f7974.firebasestorage.app",
  messagingSenderId: "650948085003",
  appId: "1:650948085003:web:86ac281fc179b16f2c8e0e",
  measurementId: "G-0JKDS902D0",
  databaseURL:
    "https://myapp-f7974-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

// Initialize Firebase
// export const analytics = getAnalytics(app);
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);
export default app;
