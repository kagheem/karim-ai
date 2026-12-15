import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase web settings are safe to ship in the browser: access is
// controlled by Authentication and the rules in firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyAP8gjUxF2qiWhXq0zY3ggXl_oIYP5pruM',
  authDomain: 'karim-ai-89c37.firebaseapp.com',
  projectId: 'karim-ai-89c37',
  storageBucket: 'karim-ai-89c37.firebasestorage.app',
  messagingSenderId: '677218063571',
  appId: '1:677218063571:web:014a11c922c38731c9b026',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
