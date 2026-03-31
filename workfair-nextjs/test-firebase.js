import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

console.log('🔧 Testing Firebase connection...\n');
console.log('Firebase Config:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
});

try {
  const app = initializeApp(firebaseConfig);
  console.log('✅ Firebase initialized successfully!\n');

  const auth = getAuth(app);
  console.log('✅ Firebase Auth initialized!\n');

  signInAnonymously(auth)
    .then((userCredential) => {
      console.log('✅ Successfully connected to Firebase!');
      console.log('User UID:', userCredential.user.uid);
    })
    .catch((error) => {
      console.log('❌ Firebase connection error:');
      console.error(error.message);
    });
} catch (error) {
  console.error('❌ Initialization failed:', error.message);
}
