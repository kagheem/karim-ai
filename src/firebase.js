
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyBij4-fookn-FgprBWBwTlPmpDiM1NfJlM",
  authDomain: "karim-ai-t.firebaseapp.com",
  projectId: "karim-ai-t",
  storageBucket: "karim-ai-t.firebasestorage.app",
  messagingSenderId: "27725743516",
  appId: "1:27725743516:web:38f4bc7214662e1c5a7459",
  measurementId: "G-QFZH51GJK9"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)