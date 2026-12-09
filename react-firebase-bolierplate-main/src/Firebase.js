import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAlod9jBxXQ0LXOXXqKGuxtmq973JXjvlA",
  authDomain: "shopping-a514a.firebaseapp.com",
  projectId: "shopping-a514a",
  storageBucket: "shopping-a514a.firebasestorage.app",
  messagingSenderId: "993034920345",
  appId: "1:993034920345:web:30095e1dd2987bbf9e7308"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

