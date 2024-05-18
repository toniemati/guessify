import { initializeApp } from "firebase/app";
import { addDoc, collection, getDocs, getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBl_11SNHeYQJZXEPGpudf_rd0wS0ZhnK8",
    authDomain: "guess-the-song-a77e7.firebaseapp.com",
    projectId: "guess-the-song-a77e7",
    storageBucket: "guess-the-song-a77e7.appspot.com",
    messagingSenderId: "104958501064",
    appId: "1:104958501064:web:1ea1a8596f8159a7c7c5fd",
    measurementId: "G-TDWS8QPBJM"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const getCollection = async (collectionName: string) => {
    const ref = collection(db, collectionName);

    return getDocs(ref);
}

const addToCollection = async (collectionName: string, data: any) => {
    const ref = collection(db, collectionName);

    await addDoc(ref, data);
}

export { addToCollection, getCollection };

