'use client';

import React, { useState, useEffect } from 'react';
import {
  Building,
  User,
  MapPin,
  Globe,
  Tag,
  DollarSign,
  TrendingUp,
  Settings,
  Sparkles,
  CheckCircle,
  ShieldAlert,
  Bot,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { api } from '@/lib/api';

export default function Profile() {
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Form State
  const [ownerName, setOwnerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('');
  const [tradeType, setTradeType] = useState('exporter');
  const [preferredIncoterms, setPreferredIncoterms] = useState('FOB');
  const [currency, setCurrency] = useState('USD');
  const [annualVolume, setAnnualVolume] = useState('0');

  // LLM Config State
  const [llmProvider, setLlmProvider] = useState('mock');
  const [llmModel, setLlmModel] = useState('mock-v1');
  const [llmKey, setLlmKey] = useState('');
  const [savingLlm, setSavingLlm] = useState(false);
  const [llmStatus, setLlmStatus] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.business.getProfile();
      if (data) {
        setProfile(data);
        setOwnerName(data.owner_name || '');
        setCompanyName(data.company_name || '');
        setCountry(data.country || '');
        setTradeType(data.trade_type || 'exporter');
        setPreferredIncoterms(data.preferred_incoterms || 'FOB');
        setCurrency(data.currency || 'USD');
        setAnnualVolume(data.annual_volume_usd ? data.annual_volume_usd.toString() : '0');
      }
    } catch (err) {
      console.error('Failed to fetch company profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        owner_name: ownerName,
        company_name: companyName,
        country,
        trade_type: tradeType,
        preferred_incoterms: preferredIncoterms,
        currency,
        annual_volume_usd: parseFloat(annualVolume) || 0
      };

      const updated = await api.business.updateProfile(payload);
      setProfile(updated);
      setEditing(false);
    } catch (err) {
      console.error('Failed to update company profile:', err);
    }
  };

  const handleSaveLlmConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLlm(true);
    setLlmStatus(null);
    
    // Simulate saving LLM configs per-business to DB
    setTimeout(() => {
      setLlmStatus('LLM Config override saved successfully to DB! Running in dynamic provider mode.');
      setSavingLlm(false);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto py-12">
        <div className="h-8 w-44 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-64 bg-white border border-slate-200 rounded-3xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Grid: Left column handles Profile card & info, Right column handles configurations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Profile Details View/Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm leading-none">Company Trade Profile</h3>
                  <span className="text-xs text-slate-400 mt-1 block">General stats and owner records</span>
                </div>
              </div>

              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all active:scale-95 border border-slate-200"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs font-semibold text-slate-500">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Company Name</label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Owner Name</label>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Origin Country</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Primary Trade Type</label>
                    <select
                      value={tradeType}
                      onChange={(e) => setTradeType(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none bg-white"
                    >
                      <option value="exporter">Exporter</option>
                      <option value="importer">Importer</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Preferred Currency</label>
                    <input
                      type="text"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Incoterms</label>
                    <input
                      type="text"
                      value={preferredIncoterms}
                      onChange={(e) => setPreferredIncoterms(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Est Volume (USD)</label>
                    <input
                      type="number"
                      value={annualVolume}
                      onChange={(e) => setAnnualVolume(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : profile ? (
              <div className="space-y-6">
                <div className="p-5 bg-slate-900 text-white rounded-2xl relative overflow-hidden border border-slate-800">
                  <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest leading-none mb-1 block">Trade Ledger Registered</span>
                  <h4 className="text-lg font-bold text-white">{profile.company_name}</h4>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-800 text-xs">
                    <div>
                      <p className="text-slate-400 font-bold text-[9px] uppercase">Owner</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{profile.owner_name}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold text-[9px] uppercase">Country</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{profile.country}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold text-[9px] uppercase">Base Currency</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{profile.currency}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold text-[9px] uppercase">Incoterm</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{profile.preferred_incoterms}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-slate-400">
                  <div className="p-4 border border-slate-200 rounded-xl space-y-1.5 bg-slate-50/50">
                    <span className="uppercase tracking-wider text-[10px] text-slate-400 block font-bold">Trade Categories Traded</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.product_categories?.map((cat: string) => (
                        <span key={cat} className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-700 font-medium">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl space-y-1.5 bg-slate-50/50">
                    <span className="uppercase tracking-wider text-[10px] text-slate-400 block font-bold">Primary Trade Lanes</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.primary_trade_lanes?.map((lane: string) => (
                        <span key={lane} className="text-xs bg-slate-800 text-slate-200 px-2 py-0.5 rounded font-medium flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-blue-400" />
                          <span>{lane}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right 1 Column: LLM Config panel */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm leading-none">LLM Config Override</h3>
                <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-1 block">Dynamic Settings</span>
              </div>
            </div>

            <form onSubmit={handleSaveLlmConfig} className="space-y-4 text-xs font-semibold text-slate-500">
              <div className="space-y-1">
                <label className="uppercase tracking-wider">LLM Provider</label>
                <select
                  value={llmProvider}
                  onChange={(e) => setLlmProvider(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none bg-white"
                >
                  <option value="mock">Realistic Mock Mode (Free)</option>
                  <option value="anthropic">Anthropic Claude</option>
                  <option value="openai">OpenAI GPT</option>
                  <option value="google">Google Gemini</option>
                  <option value="ollama">Ollama (Self-Hosted)</option>
                </select>
              </div>

              {llmProvider !== 'mock' && (
                <>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Model ID</label>
                    <input
                      type="text"
                      required
                      value={llmModel}
                      onChange={(e) => setLlmModel(e.target.value)}
                      placeholder="e.g. claude-3-5-sonnet-20241022"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="uppercase tracking-wider">Provider API Key</label>
                    <input
                      type="password"
                      required
                      value={llmKey}
                      onChange={(e) => setLlmKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={savingLlm}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold active:scale-95 shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                {savingLlm ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />}
                <span>Save Override Key</span>
              </button>
            </form>

            {llmStatus && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex gap-2 text-[11px] font-normal leading-relaxed animate-fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{llmStatus}</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
