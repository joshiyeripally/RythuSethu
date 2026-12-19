import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Sprout,
  FileSpreadsheet,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Save,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  PRIORITY_STATES,
  OTHER_STATES,
  DISTRICTS_BY_STATE,
  COMMON_CROPS,
} from '../data/indianLocations';

const DEFAULT_FORM = {
  fullName: '',
  mobileNumber: '',
  age: '',
  gender: 'Prefer not to say',
  state: 'Andhra Pradesh',
  district: '',
  mandal: '',
  village: '',
  pincode: '',
  landSize: '',
  landUnit: 'acres',
  landOwnership: 'owned',
  landholdingCategory: 'Small Farmer (1-2 Hectares)',
  farmingType: 'Crop Cultivation',
  crops: ['Paddy (Rice)'],
  irrigationAvailable: 'Yes',
  farmerCategory: 'Prefer not to say',
  annualIncomeRange: 'Prefer not to say',
  isIncomeTaxPayer: 'unknown',
  isGovtEmployee: 'unknown',
  isOrganizedPensionMember: 'unknown',
  hasCCRCCard: 'unknown',
  interestedInAgriInfra: 'no',
};

const inputCls =
  'w-full px-4 py-3 rounded-2xl border border-stone-300/90 focus:ring-2 focus:ring-[#0f3d24] focus:border-[#0f3d24] outline-none bg-white text-sm transition-shadow';

export default function WizardPage() {
  const { user, profile, updateProfile } = useAuth();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [draftSavedMsg, setDraftSavedMsg] = useState('');

  useEffect(() => {
    if (profile || user) {
      setForm((prev) => ({
        ...prev,
        ...profile,
        mobileNumber: user?.phoneNumber || profile?.mobileNumber || prev.mobileNumber,
        crops: Array.isArray(profile?.crops) && profile.crops.length ? profile.crops : prev.crops,
      }));
    }
  }, [profile, user]);

  const updateField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'state') next.district = '';
      return next;
    });
    setError('');
  };

  const toggleCrop = (cropValue) => {
    setForm((prev) => {
      const exists = prev.crops.includes(cropValue);
      return {
        ...prev,
        crops: exists ? prev.crops.filter((c) => c !== cropValue) : [...prev.crops, cropValue],
      };
    });
  };

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!form.fullName.trim() || form.fullName.trim().length < 2) {
        return lang === 'te'
          ? 'దయచేసి మీ పూర్తి పేరును నమోదు చేయండి.'
          : 'Please enter your full name.';
      }
      const ageNum = Number(form.age);
      if (!form.age || !Number.isFinite(ageNum) || ageNum < 18 || ageNum > 100) {
        return lang === 'te'
          ? 'దయచేసి సరైన వయస్సు (18–100) నమోదు చేయండి.'
          : 'Please enter a valid age between 18 and 100.';
      }
    }
    if (currentStep === 2) {
      if (!form.state) {
        return lang === 'te' ? 'దయచేసి మీ రాష్ట్రాన్ని ఎంచుకోండి.' : 'Please select your state.';
      }
      if (!form.district.trim()) {
        return lang === 'te'
          ? 'దయచేసి మీ జిల్లాను నమోదు చేయండి.'
          : 'Please select or enter your district.';
      }
      if (!form.mandal.trim() || !form.village.trim()) {
        return lang === 'te'
          ? 'దయచేసి మండలం మరియు గ్రామం పేరు నమోదు చేయండి.'
          : 'Please enter your Mandal/Taluk and Village.';
      }
      if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
        return lang === 'te'
          ? 'పిన్ కోడ్ 6 అంకెలుగా ఉండాలి.'
          : 'PIN code must be a valid 6-digit number.';
      }
    }
    if (currentStep === 3) {
      const size = Number(form.landSize);
      if (!form.landSize || !Number.isFinite(size) || size <= 0) {
        return lang === 'te'
          ? 'దయచేసి సరైన వ్యవసాయ భూమి విస్తీర్ణం నమోదు చేయండి.'
          : 'Please enter a valid agricultural land size greater than 0.';
      }
      if (!form.crops.length) {
        return lang === 'te'
          ? 'కనీసం ఒక ప్రధాన పంటను ఎంచుకోండి.'
          : 'Please select at least one cultivated crop.';
      }
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleBack = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSaveProgress = async () => {
    setSaving(true);
    setDraftSavedMsg('');
    try {
      await updateProfile({
        ...form,
        age: form.age ? Number(form.age) : '',
        landSize: form.landSize ? Number(form.landSize) : '',
        profileCompleted: Boolean(profile?.profileCompleted),
      });
      setDraftSavedMsg(lang === 'te' ? 'వివరాలు సేవ్ చేయబడ్డాయి!' : 'Progress saved safely!');
      setTimeout(() => setDraftSavedMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Could not save progress.');
    } finally {
      setSaving(false);
    }
  };

  const handleFinalSubmit = async () => {
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        ...form,
        age: Number(form.age),
        landSize: Number(form.landSize),
        profileCompleted: true,
      });
      navigate('/schemes', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to save farmer profile.');
    } finally {
      setSaving(false);
    }
  };

  const stepsMeta = [
    { num: 1, title: t('wizard.step1'), icon: User },
    { num: 2, title: t('wizard.step2'), icon: MapPin },
    { num: 3, title: t('wizard.step3'), icon: Sprout },
    { num: 4, title: t('wizard.step4'), icon: FileSpreadsheet },
    { num: 5, title: t('wizard.review'), icon: CheckCircle2 },
  ];

  const districtOptions = DISTRICTS_BY_STATE[form.state] || null;

  return (
    <div className="soft-grid-bg py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-[#0f3d24] text-xs font-extrabold uppercase tracking-wider mb-2">
            Step {step} of 5
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
            {t('wizard.title')}
          </h1>
          <p className="text-sm text-stone-600 mt-1">{t('wizard.subtitle')}</p>
        </div>

        {/* Modern Progress Stepper */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="card-surface p-4 flex items-center justify-between min-w-[540px] gap-2">
            {stepsMeta.map((s) => {
              const Icon = s.icon;
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div key={s.num} className="flex-1 flex flex-col items-center text-center">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm transition-all ${
                      active
                        ? 'bg-[#0f3d24] text-yellow-300 shadow-md scale-105'
                        : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs mt-1.5 font-bold ${
                      active ? 'text-[#072314]' : done ? 'text-emerald-700' : 'text-stone-400'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-surface p-6 sm:p-9 space-y-6 animate-fade-in">
          {error && (
            <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {draftSavedMsg && (
            <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{draftSavedMsg}</span>
            </div>
          )}

          {/* STEP 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#072314]">
                {lang === 'te' ? '1. వ్యక్తిగత వివరాలు' : '1. Personal Information'}
              </h2>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'పూర్తి పేరు *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={lang === 'te' ? 'ఉదా: వెంకట రావు' : 'e.g. Venkata Rao Muppala'}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'మొబైల్ నంబర్ (OTP ధృవీకరించబడింది)' : 'Mobile Number (Verified)'}
                  </label>
                  <input
                    type="text"
                    value={form.mobileNumber}
                    readOnly
                    className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-100 text-stone-600 text-sm cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'వయస్సు (సంవత్సరాలు) *' : 'Age (Years) *'}
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={100}
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    placeholder="e.g. 38"
                    className={inputCls}
                  />
                  <p className="text-xs text-stone-500 mt-1.5">
                    {lang === 'te'
                      ? 'రైతు బీమా (18–59) మరియు పెన్షన్ (18–40) అర్హతకు అవసరం.'
                      : 'Used for age-bound schemes like Rythu Bima (18–59) and PM-KMY (18–40).'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'లింగం (ఐచ్ఛికం)' : 'Gender (Optional)'}
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Male">{lang === 'te' ? 'పురుషుడు (Male)' : 'Male'}</option>
                    <option value="Female">{lang === 'te' ? 'మహిళ (Female)' : 'Female'}</option>
                    <option value="Other">{lang === 'te' ? 'ఇతరులు (Other)' : 'Other'}</option>
                    <option value="Prefer not to say">
                      {lang === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say'}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Location */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#072314]">
                {lang === 'te' ? '2. ప్రాంతం మరియు చిరునామా' : '2. Location Details'}
              </h2>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'రాష్ట్రం *' : 'State *'}
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className={inputCls}
                  >
                    <optgroup label={lang === 'te' ? 'ప్రధాన రాష్ట్రాలు' : 'Priority States'}>
                      {PRIORITY_STATES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {lang === 'te' ? `${s.labelTe} (${s.labelEn})` : s.labelEn}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={lang === 'te' ? 'ఇతర రాష్ట్రాలు' : 'Other States'}>
                      {OTHER_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'జిల్లా *' : 'District *'}
                  </label>
                  {districtOptions ? (
                    <select
                      value={form.district}
                      onChange={(e) => updateField('district', e.target.value)}
                      className={inputCls}
                    >
                      <option value="">
                        {lang === 'te' ? '-- జిల్లా ఎంచుకోండి --' : '-- Select District --'}
                      </option>
                      {districtOptions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) => updateField('district', e.target.value)}
                      placeholder={lang === 'te' ? 'జిల్లా పేరు' : 'Enter district name'}
                      className={inputCls}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'మండలం / తాలూకా *' : 'Mandal / Taluk *'}
                  </label>
                  <input
                    type="text"
                    value={form.mandal}
                    onChange={(e) => updateField('mandal', e.target.value)}
                    placeholder={lang === 'te' ? 'ఉదా: తెనాలి' : 'e.g. Tenali'}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'గ్రామం *' : 'Village *'}
                  </label>
                  <input
                    type="text"
                    value={form.village}
                    onChange={(e) => updateField('village', e.target.value)}
                    placeholder={lang === 'te' ? 'గ్రామం పేరు' : 'Enter village name'}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'పిన్ కోడ్ (6 అంకెలు)' : 'PIN Code (6 digits)'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                    placeholder="522211"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Agricultural Info */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#072314]">
                {lang === 'te' ? '3. వ్యవసాయ భూమి & పంట వివరాలు' : '3. Agricultural Information'}
              </h2>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'మొత్తం సాగు భూమి *' : 'Total Agricultural Land Size *'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={form.landSize}
                      onChange={(e) => updateField('landSize', e.target.value)}
                      placeholder="e.g. 3.5"
                      className={inputCls}
                    />
                    <select
                      value={form.landUnit}
                      onChange={(e) => updateField('landUnit', e.target.value)}
                      className="px-3.5 py-3 rounded-2xl border border-stone-300/90 bg-white text-sm font-semibold outline-none"
                    >
                      <option value="acres">{lang === 'te' ? 'ఎకరాలు (Acres)' : 'Acres'}</option>
                      <option value="hectares">{lang === 'te' ? 'హెక్టార్లు (Hectares)' : 'Hectares'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'భూమి యాజమాన్యం *' : 'Land Ownership *'}
                  </label>
                  <select
                    value={form.landOwnership}
                    onChange={(e) => updateField('landOwnership', e.target.value)}
                    className={inputCls}
                  >
                    <option value="owned">{lang === 'te' ? 'సొంత భూమి (Owned)' : 'Owned'}</option>
                    <option value="leased">{lang === 'te' ? 'కౌలు భూమి (Leased / Tenant)' : 'Leased / Tenant'}</option>
                    <option value="partial">
                      {lang === 'te' ? 'కొంత సొంతం & కొంత కౌలు (Partial)' : 'Partially Owned & Leased'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'భూమి వర్గం' : 'Landholding Category'}
                  </label>
                  <select
                    value={form.landholdingCategory}
                    onChange={(e) => updateField('landholdingCategory', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Marginal Farmer (< 1 Hectare)">
                      {lang === 'te' ? 'సన్నకారు రైతు (< 1 హెక్టార్ / < 2.5 ఎకరాలు)' : 'Marginal Farmer (< 1 Hectare)'}
                    </option>
                    <option value="Small Farmer (1-2 Hectares)">
                      {lang === 'te' ? 'చిన్న రైతు (1–2 హెక్టార్లు / 2.5–5 ఎకరాలు)' : 'Small Farmer (1–2 Hectares)'}
                    </option>
                    <option value="Semi-Medium / Medium Farmer (> 2 Hectares)">
                      {lang === 'te' ? 'మధ్యతరహా / పెద్ద రైతు (> 2 హెక్టార్లు)' : 'Semi-Medium / Medium (> 2 Hectares)'}
                    </option>
                    <option value="Tenant / Leased Cultivator">
                      {lang === 'te' ? 'కౌలు రైతు' : 'Tenant / Leased Cultivator'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'వ్యవసాయ రకం' : 'Type of Farming'}
                  </label>
                  <select
                    value={form.farmingType}
                    onChange={(e) => updateField('farmingType', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Crop Cultivation">{lang === 'te' ? 'పంటల సాగు' : 'Crop Cultivation'}</option>
                    <option value="Horticulture & Orchards">{lang === 'te' ? 'ఉద్యానవన / తోటల సాగు' : 'Horticulture & Orchards'}</option>
                    <option value="Dairy / Livestock & Crops">{lang === 'te' ? 'పాడి పశువులు & పంటలు' : 'Dairy / Livestock & Crops'}</option>
                    <option value="Organic / Natural Farming">{lang === 'te' ? 'సేంద్రీయ / ప్రకృతి వ్యవసాయం' : 'Organic / Natural Farming'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'నీటిపారుదల సదుపాయం (బోరు / కాలువ)' : 'Irrigation / Water Source Available?'}
                  </label>
                  <select
                    value={form.irrigationAvailable}
                    onChange={(e) => updateField('irrigationAvailable', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Yes">{lang === 'te' ? 'అవును, నీటి వనరు ఉంది' : 'Yes, water source available'}</option>
                    <option value="No">{lang === 'te' ? 'లేదు (వర్షాధారం)' : 'No (Rainfed only)'}</option>
                    <option value="Unknown">{lang === 'te' ? 'తెలియదు / తర్వాత చెబుతాను' : 'Unsure / Skip for now'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2.5">
                  {lang === 'te' ? 'ప్రధానంగా సాగు చేసే పంటలు *' : 'Main Crops Cultivated *'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {COMMON_CROPS.map((crop) => {
                    const selected = form.crops.includes(crop.value);
                    return (
                      <button
                        key={crop.value}
                        type="button"
                        onClick={() => toggleCrop(crop.value)}
                        className={`btn-press px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0f3d24] text-yellow-300 border-[#0f3d24] shadow-xs'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-emerald-600'
                        }`}
                      >
                        {lang === 'te' ? crop.labelTe : crop.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Scheme-Specific Social & Financial Info */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#072314]">
                  {lang === 'te'
                    ? '4. పథకాలకు అవసరమైన అదనపు వివరాలు'
                    : '4. Scheme-Specific Eligibility Details'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  {lang === 'te'
                    ? 'ఈ వివరాలు ఐచ్ఛికం. తెలియకపోతే "తెలియదు" ఉంచండి — మేము తప్పుడు అర్హత చూపించము.'
                    : 'Optional details used only for verified scheme rules. Leave "Unsure" if you prefer not to answer.'}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'రైతు సామాజిక వర్గం (సబ్సిడీ స్లాబ్ కోసం)' : 'Farmer Social Category (Optional)'}
                  </label>
                  <select
                    value={form.farmerCategory}
                    onChange={(e) => updateField('farmerCategory', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Prefer not to say">{lang === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say'}</option>
                    <option value="General">General</option>
                    <option value="BC / OBC">BC / OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te' ? 'వార్షిక కుటుంబ ఆదాయం (ఐచ్ఛికం)' : 'Annual Family Income Range (Optional)'}
                  </label>
                  <select
                    value={form.annualIncomeRange}
                    onChange={(e) => updateField('annualIncomeRange', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Prefer not to say">{lang === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say'}</option>
                    <option value="Below Rs. 2,00,000">Below Rs. 2,00,000</option>
                    <option value="Rs. 2,00,000 - Rs. 5,00,000">Rs. 2,00,000 – Rs. 5,00,000</option>
                    <option value="Rs. 5,00,000 - Rs. 8,00,000">Rs. 5,00,000 – Rs. 8,00,000</option>
                    <option value="Above Rs. 8,00,000">Above Rs. 8,00,000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te'
                      ? 'కుటుంబంలో ఎవరైనా ఆదాయపు పన్ను చెల్లిస్తున్నారా?'
                      : 'Is anyone in the farmer family an Income Tax Payer?'}
                  </label>
                  <select
                    value={form.isIncomeTaxPayer}
                    onChange={(e) => updateField('isIncomeTaxPayer', e.target.value)}
                    className={inputCls}
                  >
                    <option value="no">{lang === 'te' ? 'లేదు (No)' : 'No'}</option>
                    <option value="yes">{lang === 'te' ? 'అవును (Yes)' : 'Yes'}</option>
                    <option value="unknown">{lang === 'te' ? 'తెలియదు (Unknown)' : 'Unsure / Unknown'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te'
                      ? 'కుటుంబంలో ప్రభుత్వ ఉద్యోగి / పెన్షనర్ ఉన్నారా?'
                      : 'Regular Govt Employee / Govt Pensioner in family?'}
                  </label>
                  <select
                    value={form.isGovtEmployee}
                    onChange={(e) => updateField('isGovtEmployee', e.target.value)}
                    className={inputCls}
                  >
                    <option value="no">{lang === 'te' ? 'లేదు (No)' : 'No'}</option>
                    <option value="yes">{lang === 'te' ? 'అవును (Yes)' : 'Yes'}</option>
                    <option value="unknown">{lang === 'te' ? 'తెలియదు (Unknown)' : 'Unsure / Unknown'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">
                    {lang === 'te'
                      ? 'మీకు EPFO / NPS / ESIC సభ్యత్వం ఉందా? (PM-KMY కోసం)'
                      : 'Covered under EPFO / NPS / ESIC? (for PM-KMY pension)'}
                  </label>
                  <select
                    value={form.isOrganizedPensionMember}
                    onChange={(e) => updateField('isOrganizedPensionMember', e.target.value)}
                    className={inputCls}
                  >
                    <option value="no">{lang === 'te' ? 'లేదు (No)' : 'No'}</option>
                    <option value="yes">{lang === 'te' ? 'అవును (Yes)' : 'Yes'}</option>
                    <option value="unknown">{lang === 'te' ? 'తెలియదు (Unknown)' : 'Unsure / Unknown'}</option>
                  </select>
                </div>

                {(form.landOwnership === 'leased' || form.landOwnership === 'partial') && (
                  <div>
                    <label className="block text-sm font-bold text-stone-700 mb-1.5">
                      {lang === 'te'
                        ? 'మీ వద్ద CCRC (కౌలు రైతు గుర్తింపు కార్డు) ఉందా?'
                        : 'Do you hold a valid Tenant CCRC Card / Registered Lease?'}
                    </label>
                    <select
                      value={form.hasCCRCCard}
                      onChange={(e) => updateField('hasCCRCCard', e.target.value)}
                      className={inputCls}
                    >
                      <option value="yes">{lang === 'te' ? 'అవును (Yes)' : 'Yes'}</option>
                      <option value="no">{lang === 'te' ? 'లేదు (No)' : 'No'}</option>
                      <option value="unknown">{lang === 'te' ? 'తెలియదు (Unknown)' : 'Unsure / Unknown'}</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Final Review */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#072314]">
                {lang === 'te' ? '5. మీ ప్రొఫైల్ సమీక్ష' : '5. Review Your Farmer Profile'}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="p-5 rounded-2xl bg-[#f8f7f2] border border-stone-200 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {t('wizard.step1')}
                  </p>
                  <p><strong>Name:</strong> {form.fullName}</p>
                  <p><strong>Mobile:</strong> {form.mobileNumber}</p>
                  <p><strong>Age:</strong> {form.age} years</p>
                  <p><strong>Gender:</strong> {form.gender}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#f8f7f2] border border-stone-200 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {t('wizard.step2')}
                  </p>
                  <p><strong>State:</strong> {form.state}</p>
                  <p><strong>District:</strong> {form.district}</p>
                  <p><strong>Mandal / Village:</strong> {form.mandal}, {form.village}</p>
                  <p><strong>PIN:</strong> {form.pincode || 'Not provided'}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#f8f7f2] border border-stone-200 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {t('wizard.step3')}
                  </p>
                  <p><strong>Land:</strong> {form.landSize} {form.landUnit} ({form.landOwnership})</p>
                  <p><strong>Category:</strong> {form.landholdingCategory}</p>
                  <p><strong>Irrigation:</strong> {form.irrigationAvailable}</p>
                  <p><strong>Crops:</strong> {form.crops.join(', ')}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#f8f7f2] border border-stone-200 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {t('wizard.step4')}
                  </p>
                  <p><strong>Social Category:</strong> {form.farmerCategory}</p>
                  <p><strong>Income Tax Payer:</strong> {form.isIncomeTaxPayer}</p>
                  <p><strong>Govt Employee:</strong> {form.isGovtEmployee}</p>
                  <p><strong>EPFO/NPS/ESIC:</strong> {form.isOrganizedPensionMember}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-stone-200">
            <div className="flex items-center gap-2.5">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-sm cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('wizard.back')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveProgress}
                disabled={saving}
                className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-emerald-900/20 text-[#0f3d24] hover:bg-emerald-50 font-bold text-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{t('wizard.saveProgress')}</span>
              </button>
            </div>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-press inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] text-white font-bold text-sm shadow-md cursor-pointer"
              >
                <span>{t('wizard.next')}</span>
                <ArrowRight className="w-4 h-4 text-yellow-300" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleFinalSubmit}
                className="btn-press inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] text-yellow-300 font-extrabold text-sm shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{saving ? t('common.loading') : t('wizard.completeSetup')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
