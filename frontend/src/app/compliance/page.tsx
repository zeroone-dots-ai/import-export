'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Info,
  MapPin,
  Tag,
  Search,
  Sparkles,
  ArrowRight,
  RefreshCw,
  CheckCircle,
  HelpCircle,
  HelpCircle as ShieldAlert,
  Archive,
  ChevronRight,
  BookOpen,
  Check
} from 'lucide-react';
import { api } from '@/lib/api';

const MOCK_COMPLIANCE_ALERTS = [
  {
    id: 1,
    alert_type: 'documentation_requirement',
    severity: 'warning',
    title: 'Phytosanitary Certificate Expiring Soon',
    description: 'Your phytosanitary certificate for organic food exports (PC-2024-IN-7890) expires in 15 days. Active customs clearance at UAE and German borders requires renewal.',
    affected_products: ['Organic Turmeric Powder', 'Black Pepper Whole (TGSEB)', 'Cumin Seeds'],
    affected_countries: ['United Arab Emirates', 'Germany'],
    action_required: 'Apply for renewal at the Regional Plant Quarantine Office. Processing takes 5-7 business days.',
    is_archived: false
  },
  {
    id: 2,
    alert_type: 'regulatory_update',
    severity: 'info',
    title: 'EU MRL Update for Pesticide Residues in Spices',
    description: 'The European Commission updated Maximum Residue Limits (MRLs) for food pesticide residues. New testing parameters for chlorpyrifos will be enforced starting next month.',
    affected_products: ['Organic Turmeric Powder', 'Cumin Seeds', 'Coriander Seeds'],
    affected_countries: ['Germany'],
    action_required: 'Coordinate with your pre-shipment testing lab to ensure pesticide reports match the new EC limits.',
    is_archived: false
  }
];

export default function Compliance() {
  const [alerts, setAlerts] = useState<any[]>(MOCK_COMPLIANCE_ALERTS);
  const [loading, setLoading] = useState(false);

  // HS Lookup States
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupResult, setLookupResult] = useState<any | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const handleAcknowledgeAlert = (id: number) => {
    setAlerts(alerts.map((a) => {
      if (a.id === id) {
        return { ...a, is_archived: true };
      }
      return a;
    }));
  };

  const handleHsLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLookingUp(true);
    setLookupResult(null);

    // Mimic HS Tariff Search lookup using AI matching rules
    setTimeout(() => {
      const code = searchQuery.trim();
      if (code.startsWith('0910') || code.toLowerCase().includes('turmeric')) {
        setLookupResult({
          hs_code: '0910.30',
          description: 'Ginger, saffron, turmeric (curcuma), thyme, bay leaves, curry and other spices: Turmeric (curcuma)',
          tariffs: [
            { destination: 'United Arab Emirates', rate: '0% (India-UAE CEPA Preferential Rate)', standard: '5% MFN' },
            { destination: 'Germany (European Union)', rate: '0% (EU GSP Scheme)', standard: '3.7% Standard' }
          ],
          compliance_requirements: [
            'Phytosanitary Certification',
            'Certificate of Origin (Form I CEPA for UAE)',
            'Pesticide Residue Analysis Report (MRL < 0.01 mg/kg)',
            'Aflatoxin & Ochratoxin testing clearance'
          ]
        });
      } else if (code.startsWith('0904') || code.toLowerCase().includes('pepper')) {
        setLookupResult({
          hs_code: '0904.11',
          description: 'Pepper of the genus Piper; dried or crushed or ground fruits of the genus Capsicum: Pepper: Neither crushed nor ground',
          tariffs: [
            { destination: 'United Arab Emirates', rate: '0% (Preferential CEPA)', standard: '5% MFN' },
            { destination: 'Germany (European Union)', rate: '4% (EU Standard Rate)', standard: '4% MFN' }
          ],
          compliance_requirements: [
            'Phytosanitary Import Permit',
            'E. coli & Salmonella micro-biology lab clearance',
            'Certificate of Origin'
          ]
        });
      } else {
        setLookupResult({
          hs_code: code.match(/^\d+$/) ? code : '0909.31',
          description: 'Seeds of anise, badian, fennel, coriander, cumin or caraway; juniper berries: Seeds of cumin: Neither crushed nor ground',
          tariffs: [
            { destination: 'United Arab Emirates', rate: '0% Preferential', standard: '5%' }
          ],
          compliance_requirements: [
            'Standard import phytosanitary check',
            'Exporter register certificate with SpiceBoard India'
          ]
        });
      }
      setLookingUp(false);
    }, 1000);
  };

  const activeAlerts = alerts.filter((a) => !a.is_archived);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Grid layout: Left column shows active compliance warnings, Right shows HS tariff lookup */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Compliance warnings list */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm leading-none">Active Compliance Alerts</h3>
              <span className="text-xs text-slate-400 mt-1 block">Live regulatory and document checks flags</span>
            </div>

            <div className="space-y-5">
              {activeAlerts.length === 0 ? (
                <div className="p-12 text-center text-slate-400 bg-slate-50 rounded-2xl flex flex-col items-center gap-2 border border-dashed border-slate-200">
                  <ShieldCheck className="w-10 h-10 text-emerald-500" />
                  <span className="font-bold text-xs">All Trade Lanes Fully Compliant!</span>
                  <span className="text-[10px] text-slate-400">No active regulatory warnings flagged.</span>
                </div>
              ) : (
                activeAlerts.map((a) => (
                  <div
                    key={a.id}
                    className={`border rounded-2xl p-5 space-y-4 relative overflow-hidden transition-all hover:shadow-md ${
                      a.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/20'
                        : 'border-blue-200 bg-blue-50/20'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl flex items-center justify-center ${
                            a.severity === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {a.severity === 'warning' ? (
                            <AlertTriangle className="w-5 h-5" />
                          ) : (
                            <Info className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{a.title}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold capitalize tracking-wider mt-0.5 block">
                            Type: {a.alert_type.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAcknowledgeAlert(a.id)}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Acknowledge</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 font-light leading-relaxed">{a.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200/50">
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Affected Products</span>
                        <div className="flex flex-wrap gap-1.5">
                          {a.affected_products.map((p: any) => (
                            <span key={p} className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-700 font-medium">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Affected Countries</span>
                        <div className="flex flex-wrap gap-1.5">
                          {a.affected_countries.map((c: any) => (
                            <span key={c} className="text-[10px] bg-slate-800 text-white px-2 py-0.5 rounded font-medium flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5 text-blue-400" />
                              <span>{c}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-250 p-4 rounded-xl flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide">Action Required</span>
                      <p className="text-xs text-slate-700 font-semibold italic">{a.action_required}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Interactive HS Tariff Lookup */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl text-white">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm leading-none">Global Tariff Search</h3>
                <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-1 block">HS Code Lookup</span>
              </div>
            </div>

            <form onSubmit={handleHsLookup} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Enter HS Code or product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={lookingUp}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl active:scale-95 transition-all flex items-center justify-center"
              >
                {lookingUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              </button>
            </form>

            {/* Results Grid block */}
            {lookupResult && (
              <div className="space-y-4 animate-fade-in pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] font-bold bg-slate-150 text-slate-700 px-2 py-0.5 rounded">
                    HS {lookupResult.hs_code}
                  </span>
                  <p className="text-xs text-slate-500 font-light leading-relaxed mt-1">{lookupResult.description}</p>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Destination Tariff Rates</span>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 text-[11px]">
                    {lookupResult.tariffs.map((t: any, i: number) => (
                      <div key={i} className="p-3 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-slate-700">{t.destination}</p>
                          <p className="text-[9px] text-indigo-500 font-medium">{t.rate}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">Standard {t.standard}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Border Requirements</span>
                  <div className="space-y-1">
                    {lookupResult.compliance_requirements.map((req: string, i: number) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
