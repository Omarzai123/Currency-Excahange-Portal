import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBebDEvrO0KFhVAWDrQaqECMt4TWqiEXE4",
  authDomain: "money-exchange-rate-1f27c.firebaseapp.com",
  projectId: "money-exchange-rate-1f27c",
  storageBucket: "money-exchange-rate-1f27c.firebasestorage.app",
  messagingSenderId: "173520064412",
  appId: "1:173520064412:web:503324ed5931b84da1c259",
  measurementId: "G-6YL4T0MMR6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Analytics only if supported
let analytics = null;
isSupported().then(yes => yes ? analytics = getAnalytics(app) : null);

export { app, analytics, auth };
