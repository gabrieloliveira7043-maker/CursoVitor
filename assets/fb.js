// Conta do aluno no Firebase: login (Google ou e-mail/senha) e progresso salvo no Firestore.
// A chave abaixo é a configuração pública do app web (vai para o navegador de qualquer forma);
// quem protege os dados são as regras do Firestore: cada aluno só lê e grava users/{seu uid}/kv.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  initializeFirestore, collection, doc, getDocsFromServer, setDoc, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyDnokruQNhu7bjjC019azkW8Z07D0j7Rt8",
  authDomain: "curso-operacao-petrobras.firebaseapp.com",
  projectId: "curso-operacao-petrobras",
  storageBucket: "curso-operacao-petrobras.firebasestorage.app",
  messagingSenderId: "257581731394",
  appId: "1:257581731394:web:b7149695338202fb3ba7db"
});
const auth = getAuth(app);
auth.languageCode = "pt";
const db = initializeFirestore(app, { ignoreUndefinedProperties: true });

// mesma forma que o app já usa: col.get() -> {docs:[{data()}]}, col.doc(id).set()/delete()
function userCol(uid) {
  const c = collection(db, "users", uid, "kv");
  return {
    get: () => getDocsFromServer(c),
    doc: id => ({ set: v => setDoc(doc(c, id), v), delete: () => deleteDoc(doc(c, id)) })
  };
}

const MSG = {
  "auth/invalid-email": "Esse e-mail não parece válido. Confira se digitou certo.",
  "auth/missing-password": "Digite a senha.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/email-already-in-use": "Já existe uma conta com esse e-mail. Use \"Entrar\" ou \"Esqueci a senha\".",
  "auth/invalid-credential": "E-mail ou senha incorretos. Confira os dois ou use \"Esqueci a senha\".",
  "auth/wrong-password": "E-mail ou senha incorretos. Confira os dois ou use \"Esqueci a senha\".",
  "auth/user-not-found": "Não há conta com esse e-mail. Use \"Criar conta\".",
  "auth/too-many-requests": "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
  "auth/network-request-failed": "Sem conexão com a internet. Verifique a rede e tente de novo.",
  "auth/popup-blocked": "O navegador bloqueou a janela do Google. Libere pop-ups para este site e tente de novo.",
  "auth/popup-closed-by-user": "",
  "auth/cancelled-popup-request": "",
  "auth/account-exists-with-different-credential": "Esse e-mail já entra de outro jeito. Tente com e-mail e senha."
};
const msg = e => (e && e.code in MSG ? MSG[e.code] : "Não deu certo agora (" + ((e && e.code) || "erro") + "). Tente de novo.");

window.FB = {
  onUser: cb => onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email, name: u.displayName } : null)),
  google: () => signInWithPopup(auth, new GoogleAuthProvider()),
  login: (e, p) => signInWithEmailAndPassword(auth, e, p),
  signup: (e, p) => createUserWithEmailAndPassword(auth, e, p),
  reset: e => sendPasswordResetEmail(auth, e),
  logout: () => signOut(auth),
  col: userCol,
  msg
};
window.dispatchEvent(new Event("fb-ready"));
