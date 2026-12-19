import { describe, it, expect } from 'vitest';
import {
  evaluateAllSchemes,
  evaluateSchemeEligibility,
  ELIGIBILITY_STATUS,
  convertToHectares,
} from '../engine';
import { INITIAL_SCHEMES } from '../../data/schemes';
import { DEMO_PROFILES } from '../../data/demoProfiles';

describe('RythuSetu AI Deterministic Eligibility Engine', () => {
  it('converts acres to hectares accurately', () => {
    expect(convertToHectares(2.5, 'acres')).toBeCloseTo(1.0117, 3);
    expect(convertToHectares(2, 'hectares')).toBe(2);
    expect(convertToHectares(0, 'acres')).toBeNull();
  });

  it('Case 1: AP Small Landowner qualifies for PM-KISAN, APMIP, Soil Health Card, PMKSY-PDMC and NOT Telangana schemes', () => {
    const apFarmer = DEMO_PROFILES.find((p) => p.id === 'demo-ap-eligible').profile;
    const { results, summary } = evaluateAllSchemes(apFarmer, INITIAL_SCHEMES);

    expect(summary.totalEvaluated).toBe(INITIAL_SCHEMES.length);
    expect(summary.eligibleCount).toBeGreaterThanOrEqual(4);

    const byId = Object.fromEntries(results.map((r) => [r.schemeId, r]));
    expect(byId['pm-kisan'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
    expect(byId['soil-health-card'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
    expect(byId['ap-apmip'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
    expect(byId['ts-rythu-bima'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['ts-rythu-bharosa'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
  });

  it('Case 2: Missing information never produces a failed condition — classifies as POSSIBLY ELIGIBLE', () => {
    const missingInfoFarmer = DEMO_PROFILES.find((p) => p.id === 'demo-missing-info').profile;
    const pmKisan = INITIAL_SCHEMES.find((s) => s.id === 'pm-kisan');
    const res = evaluateSchemeEligibility(missingInfoFarmer, pmKisan);

    expect(res.status).toBe(ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE);
    expect(res.failedConditions.length).toBe(0);
    expect(res.unknownConditions.length).toBeGreaterThanOrEqual(2);
  });

  it('Case 3: Senior tax-paying farmer (Age 63) is NOT ELIGIBLE for PM-KISAN, Rythu Bima, and PM-KMY', () => {
    const seniorFarmer = DEMO_PROFILES.find((p) => p.id === 'demo-not-eligible').profile;
    const { results } = evaluateAllSchemes(seniorFarmer, INITIAL_SCHEMES);
    const byId = Object.fromEntries(results.map((r) => [r.schemeId, r]));

    expect(byId['pm-kisan'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['ts-rythu-bima'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['pm-kmy'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['soil-health-card'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
  });

  it('Case 4: Leased-land tenant farmer is NOT ELIGIBLE for landowner-only PM-KISAN, POSSIBLY ELIGIBLE for PMFBY/AP Annadata', () => {
    const tenantFarmer = DEMO_PROFILES.find((p) => p.id === 'demo-leased-farmer').profile;
    const { results } = evaluateAllSchemes(tenantFarmer, INITIAL_SCHEMES);
    const byId = Object.fromEntries(results.map((r) => [r.schemeId, r]));

    expect(byId['pm-kisan'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['pmfby'].status).toBe(ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE);
    expect(byId['ap-annadata-sukhibhava'].status).toBe(ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE);
    expect(byId['soil-health-card'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
  });

  it('Case 5: Farmer from Karnataka is NOT ELIGIBLE for AP or Telangana state schemes', () => {
    const kaFarmer = DEMO_PROFILES.find((p) => p.id === 'demo-other-state').profile;
    const { results } = evaluateAllSchemes(kaFarmer, INITIAL_SCHEMES);
    const byId = Object.fromEntries(results.map((r) => [r.schemeId, r]));

    expect(byId['ap-annadata-sukhibhava'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['ap-apmip'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['ts-rythu-bharosa'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['ts-rythu-bima'].status).toBe(ELIGIBILITY_STATUS.NOT_ELIGIBLE);
    expect(byId['pm-kisan'].status).toBe(ELIGIBILITY_STATUS.ELIGIBLE);
  });
});
