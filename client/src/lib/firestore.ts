import { db, storage } from "./firebase";
import { collection, doc, getDoc, getDocs, addDoc, updateDoc, query, where, orderBy, limit } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// وظائف المستخدمين
export async function getUser(userId) {
  const userDoc = await getDoc(doc(db, "users", userId));
  return userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : undefined;
}

export async function getUserByPhone(phoneNumber) {
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("phoneNumber", "==", phoneNumber));
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) return undefined;
  const userDoc = querySnapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() };
}

export async function createUser(userData) {
  const docRef = await addDoc(collection(db, "users"), {
    ...userData,
    createdAt: new Date(),
    isAdmin: userData.phoneNumber === "01055555555" // رقم الهاتف المحدد للمسؤول
  });
  return { id: docRef.id, ...userData };
}

// وظائف الكتب
export async function getBooks() {
  const booksRef = collection(db, "books");
  const q = query(booksRef, orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  
  const books = [];
  for (const bookDoc of querySnapshot.docs) {
    const bookData = { id: bookDoc.id, ...bookDoc.data() };
    
    // إحضار بيانات الفئة
    if (bookData.categoryId) {
      const categoryDoc = await getDoc(doc(db, "categories", bookData.categoryId));
      if (categoryDoc.exists()) {
        bookData.category = { id: categoryDoc.id, ...categoryDoc.data() };
      }
    }
    
    books.push(bookData);
  }
  
  return books;
}

// وظائف نادي المعرفة
export async function generateClubCodes(count) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const randomDigits = Math.floor(1000 + Math.random() * 9000); // 4 أرقام عشوائية
    const code = `ROEIA${randomDigits}`;
    
    const codeData = {
      code,
      isUsed: false,
      createdAt: new Date()
    };
    
    const docRef = await addDoc(collection(db, "clubCodes"), codeData);
    codes.push({ id: docRef.id, ...codeData });
  }
  
  return codes;
}

// وظيفة رفع الإيصالات
export async function uploadReceipt(file, path) {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}