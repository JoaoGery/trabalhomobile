import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {getFirestore} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBfQO01WiVLAnlrTNMvny2StBurfcaxZ8s",
  authDomain: "info-314bf.firebaseapp.com",
  projectId: "info-314bf",
  storageBucket: "info-314bf.firebasestorage.app",
  messagingSenderId: "680869509505",
  appId: "1:680869509505:web:e0e20b7c1a2084779c9080"
};
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };