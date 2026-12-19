import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  getFarmerProfile,
  saveFarmerProfile,
} from '../services/localDataService';

const AuthContext = createContext(null);
const DEMO_AUTH_KEY = 'rythusetu_demo_auth_user';

function isAdminPhone(phoneNumber) {
  const configuredPhones = import.meta.env.VITE_ADMIN_PHONES || '+919999999999';
  return configuredPhones
    .split(',')
    .map((phone) => phone.trim())
    .filter(Boolean)
    .includes(phoneNumber?.trim());
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmationResult, setConfirmationResult] = useState(null);

  const loadUserProfile = useCallback(async (uid, phoneNumber) => {
    if (!uid) {
      setProfile(null);
      return null;
    }
    const existing = await getFarmerProfile(uid);
    if (existing) {
      setProfile(existing);
      return existing;
    }
    setProfile({ uid, mobileNumber: phoneNumber || '', profileCompleted: false });
    return null;
  }, []);

  useEffect(() => {
    let active = true;
    const restoreDemoSession = async () => {
      try {
        const raw = localStorage.getItem(DEMO_AUTH_KEY);
        if (raw) {
          const restoredUser = JSON.parse(raw);
          const restoredProfile = await getFarmerProfile(restoredUser.uid);
          if (active) {
            setUser(restoredUser);
            setProfile(
              restoredProfile || {
                uid: restoredUser.uid,
                mobileNumber: restoredUser.phoneNumber || '',
                profileCompleted: false,
              }
            );
          }
        }
      } catch {
        localStorage.removeItem(DEMO_AUTH_KEY);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreDemoSession();
    return () => {
      active = false;
    };
  }, []);

  const sendOtp = async (indianTenDigitNumber) => {
    const cleaned = String(indianTenDigitNumber).replace(/\D/g, '');
    if (cleaned.length !== 10 || !/^[6-9]\d{9}$/.test(cleaned)) {
      throw new Error('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
    }
    const fullPhone = `+91${cleaned}`;
    setConfirmationResult({
      demoPhone: fullPhone,
      demoExpectedOtp: '123456',
    });
    return { mode: 'demo', phone: fullPhone, demoOtp: '123456' };
  };

  const verifyOtp = async (otpCode) => {
    const code = String(otpCode).trim();
    if (!/^\d{6}$/.test(code)) {
      throw new Error('Please enter the 6-digit OTP code.');
    }
    if (!confirmationResult) {
      throw new Error('Please request an OTP first.');
    }
    if (code !== confirmationResult.demoExpectedOtp) {
      throw new Error('Invalid Demo OTP. Please enter 123456 to continue in Demo Mode.');
    }

    const phone = confirmationResult.demoPhone;
    const demoUser = {
      uid: `demo_${phone.replace(/\D/g, '')}`,
      phoneNumber: phone,
      isDemo: true,
      role: isAdminPhone(phone) ? 'admin' : 'farmer',
    };
    localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    const existing = await loadUserProfile(demoUser.uid, phone);
    setConfirmationResult(null);
    return { user: demoUser, isFirstTime: !existing || !existing.profileCompleted };
  };

  const signInWithDemoPreset = async (presetProfile, asAdmin = false) => {
    const phone = asAdmin ? '+919999999999' : presetProfile.mobileNumber;
    const demoUser = {
      uid: asAdmin ? 'demo_admin_919999999999' : `demo_${presetProfile.id || phone.replace(/\D/g, '')}`,
      phoneNumber: phone,
      isDemo: true,
      role: asAdmin ? 'admin' : 'farmer',
    };
    localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);

    if (!asAdmin && presetProfile) {
      const saved = await saveFarmerProfile(demoUser.uid, {
        ...presetProfile,
        role: 'farmer',
      });
      setProfile(saved);
      return { user: demoUser, profile: saved, isFirstTime: false };
    }
    const existing = await loadUserProfile(demoUser.uid, phone);
    return { user: demoUser, profile: existing, isFirstTime: !existing?.profileCompleted };
  };

  const updateProfile = async (updatedFields) => {
    if (!user?.uid) throw new Error('Not authenticated');
    const saved = await saveFarmerProfile(user.uid, {
      ...profile,
      ...updatedFields,
      mobileNumber: user.phoneNumber || updatedFields.mobileNumber || profile?.mobileNumber || '',
    });
    setProfile(saved);
    return saved;
  };

  const refreshProfile = async () => {
    if (user?.uid) return loadUserProfile(user.uid, user.phoneNumber);
    return null;
  };

  const logout = async () => {
    localStorage.removeItem(DEMO_AUTH_KEY);
    setUser(null);
    setProfile(null);
    setConfirmationResult(null);
  };

  const isAdmin = Boolean(
    user &&
      (profile?.role === 'admin' ||
        user?.role === 'admin' ||
        isAdminPhone(user?.phoneNumber))
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        sendOtp,
        verifyOtp,
        signInWithDemoPreset,
        updateProfile,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
