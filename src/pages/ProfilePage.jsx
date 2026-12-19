import React from 'react';
import { Link } from 'react-router-dom';
import { Edit3, MapPin, Phone, Sprout, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProfilePage() {
  const { profile, user } = useAuth();
  const { lang } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            {lang === 'te' ? 'నా రైతు ప్రొఫైల్' : 'My Farmer Profile'}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {lang === 'te'
              ? 'పథకాల అర్హతను తాజాగా ఉంచడానికి మీ వివరాలను ఎప్పుడైనా అప్‌డేట్ చేయవచ్చు.'
              : 'Keep your farm details updated for accurate eligibility evaluations.'}
          </p>
        </div>

        <Link
          to="/wizard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-900 hover:bg-green-800 text-white text-sm font-bold"
        >
          <Edit3 className="w-4 h-4" />
          <span>{lang === 'te' ? 'ప్రొఫైల్ సవరించండి' : 'Edit Profile'}</span>
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div className="card-surface p-6 space-y-3">
          <h2 className="font-bold text-green-950 flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>{lang === 'te' ? 'వ్యక్తిగత వివరాలు' : 'Personal Information'}</span>
          </h2>
          <div className="text-sm space-y-1.5 text-stone-700">
            <p><strong>Name:</strong> {profile?.fullName || '-'}</p>
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-stone-400" />
              <span>{user?.phoneNumber || profile?.mobileNumber || '-'}</span>
            </p>
            <p><strong>Age:</strong> {profile?.age ? `${profile.age} years` : '-'}</p>
            <p><strong>Gender:</strong> {profile?.gender || '-'}</p>
          </div>
        </div>

        <div className="card-surface p-6 space-y-3">
          <h2 className="font-bold text-green-950 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{lang === 'te' ? 'ప్రాంతం' : 'Location'}</span>
          </h2>
          <div className="text-sm space-y-1.5 text-stone-700">
            <p><strong>State:</strong> {profile?.state || '-'}</p>
            <p><strong>District:</strong> {profile?.district || '-'}</p>
            <p><strong>Mandal / Taluk:</strong> {profile?.mandal || '-'}</p>
            <p><strong>Village:</strong> {profile?.village || '-'}</p>
            <p><strong>PIN Code:</strong> {profile?.pincode || '-'}</p>
          </div>
        </div>

        <div className="card-surface p-6 space-y-3 sm:col-span-2">
          <h2 className="font-bold text-green-950 flex items-center gap-2">
            <Sprout className="w-4 h-4" />
            <span>{lang === 'te' ? 'వ్యవసాయ & అదనపు వివరాలు' : 'Farming & Scheme Criteria'}</span>
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm text-stone-700">
            <p><strong>Land Size:</strong> {profile?.landSize} {profile?.landUnit}</p>
            <p><strong>Ownership:</strong> {profile?.landOwnership}</p>
            <p><strong>Category:</strong> {profile?.landholdingCategory}</p>
            <p><strong>Farming Type:</strong> {profile?.farmingType}</p>
            <p><strong>Irrigation:</strong> {profile?.irrigationAvailable}</p>
            <p><strong>Crops:</strong> {(profile?.crops || []).join(', ') || '-'}</p>
            <p><strong>Social Category:</strong> {profile?.farmerCategory || '-'}</p>
            <p><strong>Income Tax Payer:</strong> {profile?.isIncomeTaxPayer || 'unknown'}</p>
            <p><strong>Govt Employee:</strong> {profile?.isGovtEmployee || 'unknown'}</p>
            <p><strong>EPFO / NPS / ESIC:</strong> {profile?.isOrganizedPensionMember || 'unknown'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
