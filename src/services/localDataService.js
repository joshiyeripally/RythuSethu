import { INITIAL_SCHEMES } from '../data/schemes';

const LS_PREFIX = 'rythusetu_v1_';

function readLS(key, fallback) {
  const raw = localStorage.getItem(LS_PREFIX + key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Saved local data for "${key}" is invalid. Clear this browser's RythuSetu data and try again.`);
  }
}

function writeLS(key, value) {
  localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
}

export async function getFarmerProfile(uid) {
  if (!uid) return null;
  return readLS(`farmer_${uid}`, null);
}

export async function saveFarmerProfile(uid, profileData) {
  if (!uid) throw new Error('Authenticated user ID is required');
  const payload = {
    ...profileData,
    uid,
    updatedAt: new Date().toISOString(),
  };
  const existing = readLS(`farmer_${uid}`, {});
  const saved = {
    ...existing,
    ...payload,
    createdAt: existing.createdAt || new Date().toISOString(),
  };
  writeLS(`farmer_${uid}`, saved);
  return saved;
}

export async function fetchAllSchemes() {
  const localSchemes = readLS('schemes', null);
  if (!Array.isArray(localSchemes) || localSchemes.length === 0) {
    writeLS('schemes', INITIAL_SCHEMES);
    return INITIAL_SCHEMES;
  }
  return localSchemes;
}

export async function resetSchemesToDefaults() {
  writeLS('schemes', INITIAL_SCHEMES);
  return INITIAL_SCHEMES;
}

export async function upsertScheme(schemeData) {
  const id =
    schemeData.id ||
    schemeData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const record = {
    ...schemeData,
    id,
    updatedAt: new Date().toISOString(),
  };
  const schemes = await fetchAllSchemes();
  const index = schemes.findIndex((scheme) => scheme.id === id);
  const updated =
    index >= 0
      ? schemes.map((scheme) => (scheme.id === id ? record : scheme))
      : [record, ...schemes];
  writeLS('schemes', updated);
  return record;
}

export async function toggleSchemeActiveStatus(schemeId, isActive) {
  const schemes = await fetchAllSchemes();
  writeLS(
    'schemes',
    schemes.map((scheme) => (scheme.id === schemeId ? { ...scheme, isActive } : scheme))
  );
}

export async function deleteSchemeRecord(schemeId) {
  const schemes = await fetchAllSchemes();
  writeLS(
    'schemes',
    schemes.filter((scheme) => scheme.id !== schemeId)
  );
}

export async function fetchSavedSchemes(uid) {
  if (!uid) return {};
  return readLS(`saved_${uid}`, {});
}

export async function saveUserSchemeTracking(uid, schemeId, trackingData) {
  if (!uid || !schemeId) return;
  const payload = {
    schemeId,
    status: trackingData.status || 'Interested',
    notes: trackingData.notes || '',
    updatedAt: new Date().toISOString(),
  };
  const current = readLS(`saved_${uid}`, {});
  current[schemeId] = payload;
  writeLS(`saved_${uid}`, current);
  return payload;
}

export async function removeSavedScheme(uid, schemeId) {
  if (!uid || !schemeId) return;
  const current = readLS(`saved_${uid}`, {});
  delete current[schemeId];
  writeLS(`saved_${uid}`, current);
}

export async function fetchChecklistProgress(uid) {
  if (!uid) return {};
  return readLS(`checklist_${uid}`, {});
}

export async function saveChecklistProgress(uid, items) {
  if (!uid) return;
  writeLS(`checklist_${uid}`, items);
}

export async function fetchChatHistory(uid) {
  if (!uid) return [];
  return readLS(`chat_${uid}`, []);
}

export async function saveChatHistory(uid, messages) {
  if (!uid) return;
  writeLS(`chat_${uid}`, messages.slice(-40));
}

export async function fetchAdminStats() {
  const farmers = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(`${LS_PREFIX}farmer_`)) {
      try {
        const farmer = JSON.parse(localStorage.getItem(key));
        if (farmer) farmers.push(farmer);
      } catch {
        throw new Error(`Saved farmer record "${key}" is invalid.`);
      }
    }
  }
  return {
    totalFarmers: farmers.length,
    completedProfiles: farmers.filter((farmer) => farmer.profileCompleted).length,
    byState: farmers.reduce((acc, farmer) => {
      const state = farmer.state || 'Unspecified';
      acc[state] = (acc[state] || 0) + 1;
      return acc;
    }, {}),
    farmers: farmers.map((farmer) => ({
      id: farmer.uid || 'demo',
      fullName: farmer.fullName || 'Unnamed Farmer',
      state: farmer.state || 'N/A',
      district: farmer.district || 'N/A',
      landOwnership: farmer.landOwnership || 'N/A',
      profileCompleted: Boolean(farmer.profileCompleted),
    })),
  };
}
