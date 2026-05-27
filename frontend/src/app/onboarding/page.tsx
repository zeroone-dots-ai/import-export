'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Building2,
  DollarSign,
  TrendingUp,
  Globe,
  Tag,
  Check,
  Plus,
  X
} from 'lucide-react';
import { api } from '@/lib/api';

const AVAILABLE_CATEGORIES = [
  'spices', 'food-ingredients', 'organic-products', 'textiles', 'apparel',
  'handicrafts', 'tea-coffee', 'grains', 'aquaculture', 'leather-goods'
];

const AVAILABLE_LANES = [
  { code: 'IN->AE', name: 'India ➔ United Arab Emirates' },
  { code: 'IN->DE', name: 'India ➔ Germany' },
  { code: 'LK->IN', name: 'Sri Lanka ➔ India' },
  { code: 'IN->US', name: 'India ➔ United States' },
  { code: 'CN->IN', name: 'China ➔ India' },
  { code: 'IN->GB', name: 'India ➔ United Kingdom' }
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);

  // Form State
  const [ownerName, setOwnerName] = useState('Rajesh Sharma');
  const [companyName, setCompanyName] = useState('Spice Route Exports Pvt Ltd');
  const [country, setCountry] = useState('India');
  const [tradeType, setTradeType] = useState<'exporter' | 'importer' | 'both'>('exporter');
  const [currency, setCurrency] = useState('USD');
  const [annualVolume, setAnnualVolume] = useState('2500000');
  
  const [categories, setCategories] = useState<string[]>(['spices', 'food-ingredients']);
  const [tradeLanes, setTradeLanes] = useState<string[]>(['IN->AE', 'IN->DE']);
  
  const [preferredIncoterms, setPreferredIncoterms] = useState('FOB');
  const [customCategory, setCustomCategory] = useState('');

  // Check if profile exists and prefill
  useEffect(() => {
    api.business.getProfile()
      .then((profile) => {
        if (profile) {
          setOwnerName(profile.owner_name || '');
          setCompanyName(profile.company_name || '');
          setCountry(profile.country || '');
          setTradeType(profile.trade_type || 'exporter');
          setCurrency(profile.currency || 'USD');
          setAnnualVolume(profile.annual_volume_usd ? profile.annual_volume_usd.toString() : '');
          setCategories(profile.product_categories || []);
          setTradeLanes(profile.primary_trade_lanes || []);
          setPreferredIncoterms(profile.preferred_incoterms || 'FOB');
        }
      })
      .catch(() => {});
  }, []);

  const handleCategoryToggle = (cat: string) => {
    if (categories.includes(cat)) {
      setCategories(categories.filter((c) => c !== cat));
    } else {
      setCategories([...categories, cat]);
    }
  };

  const handleCustomCategoryAdd = () => {
    if (customCategory.trim() && !categories.includes(customCategory.trim())) {
      setCategories([...categories, customCategory.trim().toLowerCase()]);
      setCustomCategory('');
    }
  };

  const handleLaneToggle = (laneCode: string) => {
    if (tradeLanes.includes(laneCode)) {
      setTradeLanes(tradeLanes.filter((l) => l !== laneCode));
    } else {
      setTradeLanes([...tradeLanes, laneCode]);
    }
  };

  const triggerAISuggestions = () => {
    setAiSuggesting(true);
    setTimeout(() => {
      // Mocking AI suggestions based on trade type
      const suggested = tradeType === 'exporter' 
        ? ['organic-products', 'tea-coffee']
        : ['grains', 'aquaculture'];
      
      const uniqueSuggested = suggested.filter(s => !categories.includes(s));
      setCategories([...categories, ...uniqueSuggested]);
      setAiSuggesting(false);
    }, 1200);
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const payload = {
        owner_name: ownerName,
        company_name: companyName,
        country,
        trade_type: tradeType,
        product_categories: categories,
        primary_trade_lanes: tradeLanes,
        preferred_incoterms: preferredIncoterms,
        currency,
        annual_volume_usd: parseFloat(annualVolume) || 0
      };

      await api.business.onboard(payload);
      router.push('/dashboard');
    } catch (err) {
      console.error('Failed to save trade profile:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Wizard Progress Header */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs font-semibold text-slate-400 uppercase tracking-widest">
          <span>Step {step} of 5</span>
          <span>{Math.round((step / 5) * 100)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Slide-over Cards */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xl overflow-hidden">
        {step === 1 && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Business Basics</h2>
                <p className="text-xs text-slate-400">Onboard your company in the global ledger</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Company Name</label>
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Spice Route Exports Pvt Ltd"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Owner Name</label>
                <input 
                  type="text" 
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Origin Country</label>
                <input 
                  type="text" 
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. India"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Primary Trade Type</label>
                <div className="flex gap-2">
                  {(['exporter', 'importer', 'both'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTradeType(type)}
                      className={`flex-1 py-3 text-xs font-semibold rounded-xl border capitalize transition-all ${
                        tradeType === type 
                          ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold' 
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Trade Categories</h2>
                  <p className="text-xs text-slate-400">Select product categories traded globally</p>
                </div>
              </div>
              <button
                type="button"
                onClick={triggerAISuggestions}
                disabled={aiSuggesting}
                className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 rounded-lg flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <Sparkles className={`w-3.5 h-3.5 ${aiSuggesting ? 'animate-spin' : ''}`} />
                <span>{aiSuggesting ? 'AI mapping...' : 'AI Suggestions'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-2.5">
                {AVAILABLE_CATEGORIES.map((cat) => {
                  const isSelected = categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryToggle(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                        isSelected 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                          : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      <span>{cat.replace('-', ' ')}</span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-4 flex gap-2">
                <input 
                  type="text" 
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Or type a custom category..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCustomCategoryAdd}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-semibold rounded-xl text-white flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {categories.length > 0 && (
                <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Active Selections</span>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <span key={cat} className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg">
                        <span>{cat}</span>
                        <X className="w-3 h-3 text-slate-400 hover:text-red-500 cursor-pointer" onClick={() => handleCategoryToggle(cat)} />
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Primary Trade Lanes</h2>
                <p className="text-xs text-slate-400">Specify countries between which products are shipped</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {AVAILABLE_LANES.map((lane) => {
                const isSelected = tradeLanes.includes(lane.code);
                return (
                  <button
                    key={lane.code}
                    type="button"
                    onClick={() => handleLaneToggle(lane.code)}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/50 shadow-md shadow-blue-500/5 font-semibold text-blue-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <p className="text-xs text-slate-400 leading-none mb-1 font-bold">{lane.code}</p>
                      <p className="text-sm">{lane.name}</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Trade Preferences</h2>
                <p className="text-xs text-slate-400">Configure default trade currencies and shipping terms</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Trading Currency</label>
                <select 
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="INR">INR - Indian Rupee</option>
                  <option value="AED">AED - UAE Dirham</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Annual Traded Volume (Est. USD)</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <input 
                    type="number" 
                    value={annualVolume}
                    onChange={(e) => setAnnualVolume(e.target.value)}
                    placeholder="e.g. 2500000"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Preferred Incoterm</label>
                <div className="flex gap-2">
                  {['FOB', 'CIF', 'EXW', 'DDP'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setPreferredIncoterms(term)}
                      className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all ${
                        preferredIncoterms === term 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Trade Profile Card</h2>
                <p className="text-xs text-slate-400">Review your AI-generated company ledger profile</p>
              </div>
            </div>

            <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 space-y-6 relative overflow-hidden shadow-2xl">
              <div className="absolute right-0 bottom-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">Trade Ledger Registered</span>
                  <h3 className="text-xl font-bold text-white">{companyName}</h3>
                </div>
                <div className="px-2.5 py-1 bg-blue-600/20 border border-blue-500/30 text-blue-400 font-bold text-[10px] rounded-lg capitalize">
                  {tradeType}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Owner</p>
                  <p className="text-sm font-semibold text-slate-200">{ownerName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Country</p>
                  <p className="text-sm font-semibold text-slate-200">{country}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Base Currency</p>
                  <p className="text-sm font-semibold text-slate-200">{currency}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Incoterm</p>
                  <p className="text-sm font-semibold text-slate-200">{preferredIncoterms}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Primary Lanes</p>
                <div className="flex flex-wrap gap-1.5">
                  {tradeLanes.map((lane) => (
                    <span key={lane} className="text-xs bg-slate-800 border border-slate-700/60 px-2.5 py-1 rounded-lg text-slate-300 font-medium">
                      {lane}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Traded Categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <span key={cat} className="text-xs bg-blue-900/30 border border-blue-500/20 px-2.5 py-1 rounded-lg text-blue-300 font-medium">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Panel */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex justify-between items-center gap-3">
          <button
            type="button"
            disabled={step === 1 || loading}
            onClick={() => setStep(step - 1)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-blue-500/10 active:scale-95"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleSaveProfile}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10 active:scale-95"
            >
              <span>{loading ? 'Creating...' : 'Register Profile'}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
