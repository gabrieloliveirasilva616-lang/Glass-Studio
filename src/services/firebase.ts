import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const googleProvider = new GoogleAuthProvider();

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: { providerId: string; displayName: string; email: string; }[];
  }
}

export function handleFirestoreError(error: any, operation: FirestoreErrorInfo['operationType'], path: string | null = null): never {
  const authUser = auth.currentUser;
  const errorInfo: FirestoreErrorInfo = {
    error: error.message || 'Unknown Firestore error',
    operationType: operation,
    path: path,
    authInfo: {
      userId: authUser?.uid || 'unauthenticated',
      email: authUser?.email || 'none',
      emailVerified: authUser?.emailVerified || false,
      isAnonymous: authUser?.isAnonymous || false,
      providerInfo: authUser?.providerData.map(p => ({
        providerId: p.providerId,
        displayName: p.displayName || '',
        email: p.email || ''
      })) || []
    }
  };
  throw new Error(JSON.stringify(errorInfo));
}

let isLoginPending = false;

export const login = async () => {
  if (isLoginPending) return null;
  isLoginPending = true;

  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create/update user profile
    await setDoc(doc(db, 'users', user.uid), {
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      updatedAt: serverTimestamp()
    }, { merge: true });

    return user;
  } catch (error: any) {
    console.error("Login failed:", error);
    if (error.code === 'auth/popup-blocked') {
      alert("O bloqueador de popups impediu o login. Por favor, autorize popups para este site.");
    } else if (error.code === 'auth/cancelled-popup-request') {
      console.warn("Uma solicitação de login já está em andamento.");
    } else {
      alert("Houve um problema ao entrar com o Google: " + error.message);
    }
    throw error;
  } finally {
    isLoginPending = false;
  }
};

export const logout = () => signOut(auth);

// Project Operations
export const saveProject = async (userId: string, projectName: string, config: any, isPublic: boolean, existingId?: string) => {
  try {
    const data = {
      ...config,
      name: projectName,
      isPublic,
      userId,
      updatedAt: serverTimestamp()
    };

    if (existingId) {
      const projectRef = doc(db, "users", userId, "projects", existingId);
      await updateDoc(projectRef, data);
      return existingId;
    } else {
      const projectsCol = collection(db, "users", userId, "projects");
      const docRef = await addDoc(projectsCol, data);
      return docRef.id;
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? 'update' : 'create', `users/${userId}/projects`);
  }
};

export const deleteProject = async (userId: string, projectId: string) => {
  try {
    const projectRef = doc(db, "users", userId, "projects", projectId);
    await deleteDoc(projectRef);
  } catch (error) {
    handleFirestoreError(error, 'delete', `users/${userId}/projects/${projectId}`);
  }
};

// Test connection on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if(error.message?.includes('permission-denied') || error.message?.includes('insufficient permissions')) {
       // This is expected if the test/connection doc doesn't exist or is protected
       console.log("Firebase connected (permission restricted as expected)");
    } else if(error.message?.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

testConnection();
