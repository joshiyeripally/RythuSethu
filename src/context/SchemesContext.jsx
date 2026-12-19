import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  fetchAllSchemes,
  fetchSavedSchemes,
  saveUserSchemeTracking,
  removeSavedScheme,
  fetchChecklistProgress,
  saveChecklistProgress,
  upsertScheme,
  toggleSchemeActiveStatus,
  deleteSchemeRecord,
} from '../services/localDataService';
import { evaluateAllSchemes } from '../eligibility/engine';
import { useAuth } from './AuthContext';

const SchemesContext = createContext(null);

export const TRACKING_STATUSES = [
  'Interested',
  'Preparing Documents',
  'Ready to Apply',
  'Applied',
  'Application Status Pending',
];

export function SchemesProvider({ children }) {
  const { user, profile } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [schemesLoading, setSchemesLoading] = useState(true);
  const [savedSchemes, setSavedSchemes] = useState({});
  const [checklistProgress, setChecklistProgress] = useState({});
  const [lastEvaluatedAt, setLastEvaluatedAt] = useState(null);

  const loadSchemes = useCallback(async () => {
    setSchemesLoading(true);
    try {
      const data = await fetchAllSchemes();
      setSchemes(data);
    } finally {
      setSchemesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchemes();
  }, [loadSchemes]);

  useEffect(() => {
    if (!user?.uid) {
      setSavedSchemes({});
      setChecklistProgress({});
      return;
    }
    Promise.all([fetchSavedSchemes(user.uid), fetchChecklistProgress(user.uid)]).then(
      ([saved, checklist]) => {
        setSavedSchemes(saved || {});
        setChecklistProgress(checklist || {});
      }
    );
  }, [user?.uid]);

  const evaluationReport = useMemo(() => {
    if (!profile || !schemes.length) {
      return {
        results: [],
        summary: {
          totalEvaluated: 0,
          eligibleCount: 0,
          possiblyEligibleCount: 0,
          notEligibleCount: 0,
        },
      };
    }
    return evaluateAllSchemes(profile, schemes);
  }, [profile, schemes]);

  const runDiscoveryEvaluation = useCallback(() => {
    setLastEvaluatedAt(new Date().toISOString());
    return evaluationReport;
  }, [evaluationReport]);

  const toggleSaveScheme = async (schemeId, initialStatus = 'Interested') => {
    if (!user?.uid) return;
    if (savedSchemes[schemeId]) {
      await removeSavedScheme(user.uid, schemeId);
      setSavedSchemes((prev) => {
        const next = { ...prev };
        delete next[schemeId];
        return next;
      });
    } else {
      const record = await saveUserSchemeTracking(user.uid, schemeId, {
        status: initialStatus,
      });
      setSavedSchemes((prev) => ({ ...prev, [schemeId]: record }));
    }
  };

  const updateTrackingStatus = async (schemeId, status, notes = '') => {
    if (!user?.uid) return;
    const record = await saveUserSchemeTracking(user.uid, schemeId, {
      status,
      notes: notes || savedSchemes[schemeId]?.notes || '',
    });
    setSavedSchemes((prev) => ({ ...prev, [schemeId]: record }));
  };

  const toggleChecklistItem = async (schemeId, docId) => {
    if (!user?.uid) return;
    const key = `${schemeId}__${docId}`;
    const next = {
      ...checklistProgress,
      [key]: !checklistProgress[key],
    };
    setChecklistProgress(next);
    await saveChecklistProgress(user.uid, next);
  };

  // Admin actions
  const adminSaveScheme = async (schemeData) => {
    const saved = await upsertScheme(schemeData);
    await loadSchemes();
    return saved;
  };

  const adminToggleActive = async (schemeId, isActive) => {
    await toggleSchemeActiveStatus(schemeId, isActive);
    await loadSchemes();
  };

  const adminDeleteScheme = async (schemeId) => {
    await deleteSchemeRecord(schemeId);
    await loadSchemes();
  };

  return (
    <SchemesContext.Provider
      value={{
        schemes,
        schemesLoading,
        evaluationReport,
        savedSchemes,
        checklistProgress,
        lastEvaluatedAt,
        loadSchemes,
        runDiscoveryEvaluation,
        toggleSaveScheme,
        updateTrackingStatus,
        toggleChecklistItem,
        adminSaveScheme,
        adminToggleActive,
        adminDeleteScheme,
      }}
    >
      {children}
    </SchemesContext.Provider>
  );
}

export function useSchemes() {
  const ctx = useContext(SchemesContext);
  if (!ctx) throw new Error('useSchemes must be used within SchemesProvider');
  return ctx;
}
