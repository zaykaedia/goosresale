// 1) Создай Firebase проект бесплатно: https://console.firebase.google.com
// 2) Project settings → Your apps → Web app → скопируй firebaseConfig
// 3) Замени значения ниже на свои.
// 4) В Firebase включи Authentication → Email/Password, Firestore Database и Storage.

export const firebaseConfig = {
  apiKey: "AIzaSyBz5gTEehbkLUCuQ0OH6QuHcsMvnLl0iOM",
  authDomain: "gossresale.firebaseapp.com",
  projectId: "gossresale",
  storageBucket: "gossresale.firebasestorage.app",
  messagingSenderId: "997008061068",
  appId: "1:997008061068:web:27b07ff8bdcaa957d481a9",
  measurementId: "G-8VW8TYVJPX"
};

// Email админа. Именно этот пользователь увидит админ-панель.
export const ADMIN_EMAIL = "admin@gosresale.ai";
