/**
 * Deterministic Government Scheme Eligibility Engine
 *
 * Strictly rule-based and transparent:
 * - Returns 'ELIGIBLE', 'POSSIBLY ELIGIBLE', or 'NOT ELIGIBLE'.
 * - Never classifies missing or unknown information as a failed condition.
 * - Never overrides rules with AI guesses.
 */

export const ELIGIBILITY_STATUS = {
  ELIGIBLE: 'ELIGIBLE',
  POSSIBLY_ELIGIBLE: 'POSSIBLY ELIGIBLE',
  NOT_ELIGIBLE: 'NOT ELIGIBLE',
};

const ACRES_TO_HECTARES = 0.404686;

export function convertToHectares(landSize, landUnit = 'acres') {
  const num = Number(landSize);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (landUnit === 'hectares') return Number(num.toFixed(4));
  return Number((num * ACRES_TO_HECTARES).toFixed(4));
}

function isUnknownValue(val) {
  return (
    val === undefined ||
    val === null ||
    val === '' ||
    val === 'unknown' ||
    val === 'Unknown' ||
    val === 'Prefer not to say'
  );
}

function parseYesNo(val) {
  if (val === true || val === 'yes' || val === 'Yes') return true;
  if (val === false || val === 'no' || val === 'No') return false;
  return null; // unknown
}

/**
 * Evaluates a single farmer profile against a single scheme's deterministic rules.
 */
export function evaluateSchemeEligibility(profile = {}, scheme) {
  const rules = scheme.rules || {};
  const conditions = [];

  const addCondition = (key, state, label, labelTe, detail, detailTe) => {
    conditions.push({ key, state, label, labelTe, detail, detailTe });
  };

  // 1. Scheme Active check
  if (scheme.isActive === false) {
    addCondition(
      'active',
      'failed',
      'Scheme active status',
      'పథకం అమలు స్థితి',
      'This scheme is currently marked inactive by administrators.',
      'ఈ పథకం ప్రస్తుతం నిలిపివేయబడింది.'
    );
  }

  // 2. State Applicability
  const stateAppliesAll =
    !scheme.stateApplicability || scheme.stateApplicability.includes('ALL');
  if (!stateAppliesAll) {
    if (isUnknownValue(profile.state)) {
      addCondition(
        'state',
        'unknown',
        'State of residence',
        'రాష్ట్రం',
        `Requires residence in ${scheme.stateApplicability.join(', ')}. Your state is missing.`,
        `${scheme.stateApplicability.join(', ')} రాష్ట్రానికి చెందిన రైతు అయి ఉండాలి. మీ రాష్ట్ర వివరాలు లేవు.`
      );
    } else if (scheme.stateApplicability.includes(profile.state)) {
      addCondition(
        'state',
        'satisfied',
        'State applicability',
        'రాష్ట్ర అర్హత',
        `Applicable in ${profile.state}.`,
        `${profile.state} రాష్ట్రానికి వర్తిస్తుంది.`
      );
    } else {
      addCondition(
        'state',
        'failed',
        'State applicability',
        'రాష్ట్ర అర్హత',
        `Only applicable in ${scheme.stateApplicability.join(', ')}; your profile lists ${profile.state}.`,
        `ఈ పథకం ${scheme.stateApplicability.join(', ')} రాష్ట్రానికి మాత్రమే; మీ ప్రొఫైల్‌లో ${profile.state} ఉంది.`
      );
    }
  } else {
    addCondition(
      'state',
      'satisfied',
      'Pan-India central scheme',
      'దేశవ్యాప్త కేంద్ర పథకం',
      'Applicable across all Indian states and UTs.',
      'భారతదేశంలోని అన్ని రాష్ట్రాల రైతులకు వర్తిస్తుంది.'
    );
  }

  // 3. Cultivable Land Size (in hectares)
  const hectares = convertToHectares(profile.landSize, profile.landUnit);
  if (rules.requiresCultivableLand) {
    if (hectares === null) {
      addCondition(
        'landSize',
        'unknown',
        'Cultivable land size',
        'సాగు భూమి విస్తీర్ణం',
        'Land size is required to evaluate this scheme.',
        'ఈ పథకం అర్హత కోసం భూమి విస్తీర్ణం అవసరం.'
      );
    } else {
      const minOk = rules.minHectares == null || hectares >= rules.minHectares;
      const maxOk = rules.maxHectares == null || hectares <= rules.maxHectares;
      if (minOk && maxOk) {
        addCondition(
          'landSize',
          'satisfied',
          'Landholding extent',
          'భూమి విస్తీర్ణ అర్హత',
          `Your landholding (${profile.landSize} ${profile.landUnit || 'acres'} ≈ ${hectares} ha) meets scheme requirements.`,
          `మీ భూమి (${profile.landSize} ${profile.landUnit === 'hectares' ? 'హెక్టార్లు' : 'ఎకరాలు'} ≈ ${hectares} హెక్టార్లు) పథకం నిబంధనలకు సరిపోతుంది.`
        );
      } else {
        addCondition(
          'landSize',
          'failed',
          'Landholding extent limit',
          'భూమి విస్తీర్ణ పరిమితి',
          rules.maxHectares != null && hectares > rules.maxHectares
            ? `Landholding (${hectares} ha) exceeds the scheme maximum of ${rules.maxHectares} hectares.`
            : `Landholding (${hectares} ha) is below the minimum of ${rules.minHectares} hectares.`,
          rules.maxHectares != null && hectares > rules.maxHectares
            ? `మీ భూమి (${hectares} హెక్టార్లు) గరిష్ట పరిమితి (${rules.maxHectares} హెక్టార్లు) కంటే ఎక్కువగా ఉంది.`
            : `మీ భూమి (${hectares} హెక్టార్లు) కనీస పరిమితి (${rules.minHectares} హెక్టార్లు) కంటే తక్కువగా ఉంది.`
        );
      }
    }
  }

  // 4. Land Ownership
  if (rules.allowedOwnerships && rules.allowedOwnerships.length > 0) {
    if (isUnknownValue(profile.landOwnership)) {
      addCondition(
        'landOwnership',
        'unknown',
        'Land ownership type',
        'భూమి యాజమాన్య స్థితి',
        'Requires knowing whether land is owned, leased, or partially owned.',
        'భూమి సొంతమా లేదా కౌలుదా అనే వివరాలు అవసరం.'
      );
    } else if (rules.allowedOwnerships.includes(profile.landOwnership)) {
      addCondition(
        'landOwnership',
        'satisfied',
        'Land ownership eligibility',
        'భూమి యాజమాన్య అర్హత',
        `Land ownership (${profile.landOwnership}) is eligible under this scheme.`,
        `మీ భూమి యాజమాన్యం (${profile.landOwnership}) ఈ పథకానికి అర్హమైనది.`
      );

      // Tenant / Leased specific documentation checks
      if (profile.landOwnership === 'leased' && rules.requiresCCRCForTenants) {
        const ccrc = parseYesNo(profile.hasCCRCCard);
        if (ccrc === true) {
          addCondition(
            'ccrc',
            'satisfied',
            'Tenant CCRC card holder',
            'కౌలు రైతు CCRC కార్డు',
            'You indicated holding a valid Crop Cultivator Rights Card (CCRC).',
            'మీ వద్ద CCRC కౌలు రైతు కార్డు ఉన్నట్లు తెలిపారు.'
          );
        } else if (ccrc === false) {
          addCondition(
            'ccrc',
            'unknown',
            'Tenant CCRC card verification',
            'కౌలు రైతు CCRC కార్డు పరిశీలన',
            'Tenant farmers in AP require a valid CCRC card issued by the Village Secretariat.',
            'కౌలు రైతులకు గ్రామ సచివాలయం జారీ చేసే CCRC కార్డు అవసరం.'
          );
        } else {
          addCondition(
            'ccrc',
            'unknown',
            'Tenant CCRC card status',
            'CCRC కార్డు వివరాలు',
            'CCRC card status is not specified for tenant eligibility verification.',
            'కౌలు రైతు CCRC కార్డు స్థితి ఇంకా తెలియదు.'
          );
        }
      }

      if (profile.landOwnership === 'leased' && rules.requiresLeaseProofForTenants) {
        addCondition(
          'leaseProof',
          'unknown',
          'Registered lease / tenant agreement',
          'కౌలు ఒప్పంద పత్రం',
          'Tenant farmers must submit a valid lease agreement or state-recognized cultivation proof.',
          'కౌలు రైతులు చెల్లుబాటు అయ్యే కౌలు ఒప్పంద పత్రాన్ని సమర్పించాలి.'
        );
      }
    } else {
      addCondition(
        'landOwnership',
        'failed',
        'Land ownership requirement',
        'భూమి యాజమాన్య నిబంధన',
        `Requires ${rules.allowedOwnerships.join(' or ')} land; your profile indicates '${profile.landOwnership}' land.`,
        `ఈ పథకానికి సొంత భూమి (${rules.allowedOwnerships.join(' / ')}) అవసరం; మీ ప్రొఫైల్‌లో కౌలు భూమి ('${profile.landOwnership}') ఉంది.`
      );
    }
  }

  // 5. Age Bounds
  if (rules.minAge != null || rules.maxAge != null) {
    const age = Number(profile.age);
    if (!Number.isFinite(age) || age <= 0) {
      addCondition(
        'age',
        'unknown',
        'Farmer age',
        'రైతు వయస్సు',
        `Requires age verification (${rules.minAge ?? 18} to ${rules.maxAge ?? 'any'} years).`,
        `వయస్సు నిర్ధారణ (${rules.minAge ?? 18} నుండి ${rules.maxAge ?? 'పైబడి'} ఏళ్ళు) అవసరం.`
      );
    } else {
      const minAgeOk = rules.minAge == null || age >= rules.minAge;
      const maxAgeOk = rules.maxAge == null || age <= rules.maxAge;
      if (minAgeOk && maxAgeOk) {
        addCondition(
          'age',
          'satisfied',
          'Age requirement',
          'వయస్సు అర్హత',
          `Age (${age} years) is within the allowed range (${rules.minAge ?? 18}–${rules.maxAge ?? 'no upper limit'}).`,
          `మీ వయస్సు (${age} ఏళ్ళు) నిబంధనల పరిధిలో (${rules.minAge ?? 18}–${rules.maxAge ?? 'పరిమితి లేదు'}) ఉంది.`
        );
      } else {
        addCondition(
          'age',
          'failed',
          'Age requirement',
          'వయస్సు పరిమితి',
          `Age (${age} years) is outside the mandatory range (${rules.minAge ?? 18}–${rules.maxAge ?? 'no limit'}).`,
          `మీ వయస్సు (${age} ఏళ్ళు) ఈ పథకం తప్పనిసరి వయస్సు పరిమితి (${rules.minAge ?? 18}–${rules.maxAge ?? 'పరిమితి లేదు'}) లోపల లేదు.`
        );
      }
    }
  }

  // 6. Crop Cultivation
  if (rules.requiresCropCultivation) {
    if (!Array.isArray(profile.crops) || profile.crops.length === 0) {
      addCondition(
        'crops',
        'unknown',
        'Cultivated crops',
        'సాగు చేస్తున్న పంటలు',
        'Main crops cultivated are not listed in your profile.',
        'మీరు సాగు చేసే ప్రధాన పంటల వివరాలు ఇంకా నమోదు చేయలేదు.'
      );
    } else {
      addCondition(
        'crops',
        'satisfied',
        'Active crop cultivation',
        'పంట సాగు వివరాలు',
        `Cultivating ${profile.crops.join(', ')}.`,
        `మీరు ${profile.crops.join(', ')} పంటలు సాగు చేస్తున్నారు.`
      );
    }
  }

  // 7. Irrigation / Water Source Requirement
  if (rules.requiresIrrigationSource) {
    const irr = parseYesNo(profile.irrigationAvailable);
    if (irr === true) {
      addCondition(
        'irrigation',
        'satisfied',
        'Water source availability',
        'నీటి వనరు లభ్యత',
        'Water/irrigation source is available on the farm for micro-irrigation.',
        'డ్రిప్/స్ప్రింక్లర్ కోసం పొలంలో నీటి వనరు అందుబాటులో ఉంది.'
      );
    } else if (irr === false) {
      addCondition(
        'irrigation',
        'failed',
        'Water source requirement',
        'నీటి వనరు అవసరం',
        'Micro-irrigation systems require an available water source (borewell/canal/open well).',
        'డ్రిప్/స్ప్రింక్లర్ పథకానికి పొలంలో నీటి వనరు (బోరు/కాలువ/బావి) ఉండాలి.'
      );
    } else {
      addCondition(
        'irrigation',
        'unknown',
        'Water source availability',
        'నీటి వనరు వివరాలు',
        'Irrigation/water source availability is unknown and needs confirmation.',
        'మీ పొలంలో నీటి వనరు ఉందో లేదో ఇంకా తెలియదు.'
      );
    }
  }

  // 8. Income Tax Payer Exclusion
  if (rules.excludeIncomeTaxPayers) {
    const isTax = parseYesNo(profile.isIncomeTaxPayer);
    if (isTax === true) {
      addCondition(
        'taxPayer',
        'failed',
        'Non-income-tax-payer criterion',
        'ఆదాయపు పన్ను మినహాయింపు నిబంధన',
        'Income tax payers are excluded under official scheme guidelines.',
        'ఆదాయపు పన్ను చెల్లించే వారు ఈ పథకానికి అనర్హులు.'
      );
    } else if (isTax === false) {
      addCondition(
        'taxPayer',
        'satisfied',
        'Non-income-tax-payer criterion',
        'ఆదాయపు పన్ను స్థితి',
        'Confirmed not an income tax payer.',
        'ఆదాయపు పన్ను చెల్లింపుదారు కాదని నిర్ధారించబడింది.'
      );
    } else {
      addCondition(
        'taxPayer',
        'unknown',
        'Income tax payer declaration',
        'ఆదాయపు పన్ను వివరాలు',
        'Income tax payer status is not provided; non-taxpayer status is mandatory.',
        'మీరు ఆదాయపు పన్ను చెల్లిస్తారా లేదా అనే సమాచారం లేదు.'
      );
    }
  }

  // 9. Government Employee Exclusion
  if (rules.excludeGovtEmployees) {
    const isGovt = parseYesNo(profile.isGovtEmployee);
    if (isGovt === true) {
      addCondition(
        'govtEmployee',
        'failed',
        'Non-government-employee criterion',
        'ప్రభుత్వ ఉద్యోగి మినహాయింపు నిబంధన',
        'Serving/retired regular government employees (excluding Group D/MTS norms) are excluded.',
        'ప్రభుత్వ ఉద్యోగులు / పెన్షనర్లు ఈ పథకానికి అర్హులు కారు.'
      );
    } else if (isGovt === false) {
      addCondition(
        'govtEmployee',
        'satisfied',
        'Non-government-employee criterion',
        'ప్రభుత్వ ఉద్యోగి స్థితి',
        'Confirmed not a regular government employee.',
        'ప్రభుత్వ ఉద్యోగి కాదని నిర్ధారించబడింది.'
      );
    } else {
      addCondition(
        'govtEmployee',
        'unknown',
        'Government employment declaration',
        'ప్రభుత్వ ఉద్యోగ వివరాలు',
        'Government employment status in the family is unknown and requires confirmation.',
        'కుటుంబంలో ప్రభుత్వ ఉద్యోగులు ఉన్నారా లేదా అనే వివరాలు అవసరం.'
      );
    }
  }

  // 10. Organized Pension Exclusion (PM-KMY)
  if (rules.excludeOrganizedPensionMembers) {
    const hasPension = parseYesNo(profile.isOrganizedPensionMember);
    if (hasPension === true) {
      addCondition(
        'pensionExclusion',
        'failed',
        'Not covered under EPFO/NPS/ESIC',
        'EPFO/NPS/ESIC సభ్యత్వ మినహాయింపు',
        'Farmers already covered under EPFO, NPS, or ESIC are ineligible for PM-KMY.',
        'EPFO, NPS లేదా ESIC పథకాలలో ఉన్నవారు PM-KMY కు అనర్హులు.'
      );
    } else if (hasPension === false) {
      addCondition(
        'pensionExclusion',
        'satisfied',
        'Not covered under EPFO/NPS/ESIC',
        'EPFO/NPS/ESIC స్థితి',
        'Confirmed not covered under EPFO, NPS, or ESIC.',
        'EPFO, NPS లేదా ESIC సభ్యత్వం లేదని నిర్ధారించబడింది.'
      );
    } else {
      addCondition(
        'pensionExclusion',
        'unknown',
        'EPFO/NPS/ESIC membership status',
        'EPFO/NPS/ESIC సభ్యత్వ వివరాలు',
        'Whether you are enrolled in EPFO/NPS/ESIC is not yet confirmed.',
        'మీకు EPFO, NPS లేదా ESIC సభ్యత్వం ఉందో లేదో ఇంకా నిర్ధారించలేదు.'
      );
    }
  }

  // 11. Infrastructure Project DPR requirement (AIF)
  if (rules.requiresInfraProjectDPR) {
    const infra = parseYesNo(profile.interestedInAgriInfra);
    if (infra === true) {
      addCondition(
        'infraDPR',
        'unknown',
        'Approved Agri-Infra Project (DPR) & Bank Appraisal',
        'ప్రాజెక్ట్ నివేదిక (DPR) & బ్యాంకు ఆమోదం',
        'Interest noted. Final eligibility depends on submitting a viable DPR and bank credit appraisal.',
        'మీరు ఆసక్తి చూపారు. తుది అర్హత ప్రాజెక్ట్ DPR మరియు బ్యాంకు ఆమోదంపై ఆధారపడి ఉంటుంది.'
      );
    } else {
      addCondition(
        'infraDPR',
        'unknown',
        'Post-harvest infrastructure project proposal (DPR)',
        'కోత అనంతర మౌలిక సదుపాయాల ప్రాజెక్ట్ (DPR)',
        rules.seasonalCheckNote ||
          'Requires a specific post-harvest/storage infrastructure project proposal and bank sanction.',
        rules.seasonalCheckNoteTe ||
          'గోదాము/కోల్డ్ స్టోరేజ్ వంటి ప్రాజెక్ట్ నివేదిక (DPR) మరియు బ్యాంకు మంజూరు అవసరం.'
      );
    }
  }

  // 12. Bank Credit / Seasonal Portal Official Verification Conditions
  if (rules.requiresBankCreditAssessment) {
    addCondition(
      'bankAssessment',
      'unknown',
      'Bank KYC & credit appraisal',
      'బ్యాంకు KYC & క్రెడిట్ పరిశీలన',
      rules.seasonalCheckNote ||
        'Final loan limit and approval require bank KYC and non-defaulter verification.',
      rules.seasonalCheckNoteTe ||
        'బ్యాంకు KYC మరియు క్రెడిట్ అర్హత పరిశీలన బ్యాంకు స్థాయిలో జరుగుతుంది.'
    );
  }

  if (rules.requiresSeasonalPortalCheck) {
    addCondition(
      'officialPortalCheck',
      'unknown',
      'Official state/seasonal notification check',
      'అధికారిక సీజన్ / ప్రభుత్వ పోర్టల్ నిర్ధారణ',
      rules.seasonalCheckNote ||
        'Requires checking active seasonal cut-off dates, district notification, or latest state GO on the official portal.',
      rules.seasonalCheckNoteTe ||
        'తాజా ప్రభుత్వ మార్గదర్శకాలు, జిల్లా/పంట నోటిఫికేషన్‌ను అధికారిక పోర్టల్‌లో తనిఖీ చేయాలి.'
    );
  }

  // Compute deterministic status
  const failedConditions = conditions.filter((c) => c.state === 'failed');
  const unknownConditions = conditions.filter((c) => c.state === 'unknown');
  const satisfiedConditions = conditions.filter((c) => c.state === 'satisfied');

  let status = ELIGIBILITY_STATUS.ELIGIBLE;
  if (failedConditions.length > 0) {
    status = ELIGIBILITY_STATUS.NOT_ELIGIBLE;
  } else if (unknownConditions.length > 0) {
    status = ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE;
  }

  // Build concise reasons
  const reasons = [];
  const reasonsTe = [];
  if (status === ELIGIBILITY_STATUS.ELIGIBLE) {
    reasons.push(
      `All ${satisfiedConditions.length} verified profile criteria match official ${scheme.shortName} requirements.`
    );
    reasonsTe.push(
      `మీ ప్రొఫైల్‌లోని మొత్తం ${satisfiedConditions.length} ప్రధాన అర్హత నిబంధనలు ${scheme.shortName} పథకానికి సరిపోతున్నాయి.`
    );
  } else if (status === ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE) {
    reasons.push(
      `You satisfy ${satisfiedConditions.length} criteria, but ${unknownConditions.length} condition(s) need missing profile details or official department verification.`
    );
    reasonsTe.push(
      `మీరు ${satisfiedConditions.length} నిబంధనలను పూర్తి చేశారు, కానీ ${unknownConditions.length} అంశాలకు అదనపు వివరాలు లేదా అధికారిక పోర్టల్ నిర్ధారణ అవసరం.`
    );
  } else {
    reasons.push(
      `Not eligible because ${failedConditions.length} mandatory requirement(s) did not match: ${failedConditions
        .map((f) => f.label)
        .join(', ')}.`
    );
    reasonsTe.push(
      `${failedConditions.length} తప్పనిసరి నిబంధన(లు) సరిపోకపోవడం వల్ల అర్హత లేదు: ${failedConditions
        .map((f) => f.labelTe)
        .join(', ')}.`
    );
  }

  // Tailor next steps
  const nextSteps = [];
  const nextStepsTe = [];
  if (status === ELIGIBILITY_STATUS.ELIGIBLE) {
    nextSteps.push('Prepare the required documents listed in your personalized checklist.');
    nextSteps.push(`Verify final beneficiary status and apply directly on ${scheme.officialApplicationUrl}`);
    nextStepsTe.push('మీ పత్రాల జాబితాలో చూపిన అవసరమైన పత్రాలను సిద్ధం చేసుకోండి.');
    nextStepsTe.push(`అధికారిక వెబ్‌సైట్ (${scheme.officialApplicationUrl}) లేదా సమీప రైతు సేవా కేంద్రంలో దరఖాస్తు చేయండి.`);
  } else if (status === ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE) {
    nextSteps.push('Update any missing details in your Farmer Profile or confirm official conditions below.');
    nextSteps.push(`Check the official portal (${scheme.officialSourceUrl}) or local Agriculture Officer before applying.`);
    nextStepsTe.push('మీ ప్రొఫైల్‌లో లేని వివరాలను పూర్తి చేయండి లేదా దిగువ పేర్కొన్న షరతులను తనిఖీ చేయండి.');
    nextStepsTe.push(`దరఖాస్తు చేసే ముందు అధికారిక పోర్టల్ (${scheme.officialSourceUrl}) లేదా వ్యవసాయ అధికారిని సంప్రదించండి.`);
  } else {
    nextSteps.push('Review the unmet mandatory criterion above. Do not submit an ineligible application.');
    nextSteps.push('Explore other schemes marked Eligible or Possibly Eligible on your dashboard.');
    nextStepsTe.push('పై అనర్హత కారణాన్ని పరిశీలించండి.');
    nextStepsTe.push('మీకు అర్హత ఉన్న లేదా అవకాశం ఉన్న ఇతర ప్రభుత్వ పథకాలను చూడండి.');
  }

  return {
    schemeId: scheme.id,
    scheme,
    status,
    reasons,
    reasonsTe,
    conditionsEvaluated: conditions,
    satisfiedConditions,
    unknownConditions,
    failedConditions,
    requiredDocuments: scheme.requiredDocuments || [],
    nextSteps,
    nextStepsTe,
    officialSourceUrl: scheme.officialSourceUrl,
    officialApplicationUrl: scheme.officialApplicationUrl,
    lastVerifiedDate: scheme.lastVerifiedDate,
  };
}

/**
 * Evaluates all active schemes for a farmer and sorts:
 * ELIGIBLE first, then POSSIBLY ELIGIBLE, then NOT ELIGIBLE.
 */
export function evaluateAllSchemes(profile = {}, schemes = []) {
  const rank = {
    [ELIGIBILITY_STATUS.ELIGIBLE]: 0,
    [ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE]: 1,
    [ELIGIBILITY_STATUS.NOT_ELIGIBLE]: 2,
  };

  const results = schemes
    .filter((s) => s.isActive !== false)
    .map((scheme) => evaluateSchemeEligibility(profile, scheme))
    .sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return b.satisfiedConditions.length - a.satisfiedConditions.length;
    });

  const summary = {
    totalEvaluated: results.length,
    eligibleCount: results.filter((r) => r.status === ELIGIBILITY_STATUS.ELIGIBLE).length,
    possiblyEligibleCount: results.filter(
      (r) => r.status === ELIGIBILITY_STATUS.POSSIBLY_ELIGIBLE
    ).length,
    notEligibleCount: results.filter((r) => r.status === ELIGIBILITY_STATUS.NOT_ELIGIBLE).length,
  };

  return { results, summary };
}
