import { useState, useEffect } from "react";
import { auth, phoneProvider } from "@/lib/firebase";
import { signInWithPhoneNumber, RecaptchaVerifier, signOut } from "firebase/auth";
import { getUserByPhone, createUser } from "@/lib/firestore";

export function useFirebaseAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verificationId, setVerificationId] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        // البحث عن المستخدم في Firestore أو إنشاء مستخدم جديد
        const phoneNumber = firebaseUser.phoneNumber;
        let userData = await getUserByPhone(phoneNumber);
        
        if (!userData) {
          // إذا كان المستخدم جديدًا، اطلب منه إكمال بياناته
          // هنا يمكن تنفيذ منطق إضافي لإكمال البيانات
        }
        
        setUser(userData);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const setupRecaptcha = () => {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible'
    });
  };

  const sendVerificationCode = async (phoneNumber) => {
    try {
      setupRecaptcha();
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setVerificationId(confirmationResult.verificationId);
      return true;
    } catch (error) {
      console.error("Error sending verification code:", error);
      return false;
    }
  };

  const verifyCode = async (code) => {
    try {
      await confirmationResult.confirm(code);
      return true;
    } catch (error) {
      console.error("Error verifying code:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      return true;
    } catch (error) {
      console.error("Error signing out:", error);
      return false;
    }
  };

  const registerUser = async (userData) => {
    try {
      const newUser = await createUser(userData);
      setUser(newUser);
      return true;
    } catch (error) {
      console.error("Error registering user:", error);
      return false;
    }
  };

  return {
    user,
    loading,
    sendVerificationCode,
    verifyCode,
    logout,
    registerUser,
    isAdmin: user?.isAdmin || false
  };
}