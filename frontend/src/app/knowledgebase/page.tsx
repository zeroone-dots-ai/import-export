'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  FileText,
  Globe,
  ExternalLink,
  ChevronRight,
  CheckCircle,
  Clock,
  Building,
  Info,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  HelpCircle as QuestionIcon,
  Search
} from 'lucide-react';

const JOURNEY_STEPS = [
  {
    phase: 'Phase 1',
    title: 'Business Setup & Licensing',
    duration: '7 - 10 Days',
    description: 'Establish your legal entity, register under Indian tax laws, and obtain global trading clearances.',
    tasks: [
      'Register a business entity (Proprietorship, LLP, or Pvt Ltd)',
      'Apply for a Permanent Account Number (PAN) & GSTIN Registration',
      'Open a Current Bank Account with an Authorized Dealer (AD) bank',
      'Obtain the Import Export Code (IEC) online from the DGFT portal (instant clearance)'
    ]
  },
  {
    phase: 'Phase 2',
    title: 'Trade Registrations & Sourcing',
    duration: '10 - 15 Days',
    description: 'Partner with regulatory councils and qualify your export/import cargo listings.',
    tasks: [
      'Register with the Export Promotion Council (EPC) to obtain an RCMC (e.g. SpiceBoard, APEDA)',
      'Register your Authorized Dealer (AD) Code at the chosen shipping port customs EDI system',
      'Set up your ICEGATE portal account for filing customs entry forms (Shipping Bills)',
      'Qualify products and locate reliable domestic suppliers or buyers'
    ]
  },
  {
    phase: 'Phase 3',
    title: 'Freight Booking & AI Paperwork',
    duration: '3 - 5 Days',
    description: 'Finalize international shipping terms and compile matching border documents.',
    tasks: [
      'Negotiate trade contracts and establish Incoterms (e.g., FOB, CIF)',
      'Book cargo container space with custom freight forwarders',
      'Compile packing lists, commercial invoices, and export contracts',
      'Run AI Document audits to identify and fix ledger discrepancy errors'
    ]
  },
  {
    phase: 'Phase 4',
    title: 'Port Customs & Border Crossing',
    duration: '2 - 4 Days',
    description: 'Submit filings at port customs, clear border inspection, and cross boundaries.',
    tasks: [
      'File the Shipping Bill (exports) or Bill of Entry (imports) on ICEGATE',
      'Trigger border inspection and obtain Let Export Order (LEO) from Customs',
      'Retrieve the Bill of Lading (BL) from the ocean carrier upon vessel loading',
      'Provide Certificate of Origin (COO) to claim preferential import tariffs'
    ]
  },
  {
    phase: 'Phase 5',
    title: 'Settlement & Bank Realization',
    duration: 'Net 30 - 60 Days',
    description: 'Verify foreign exchange inward receipts and close trade files at the RBI.',
    tasks: [
      'Submit shipping documents to your bank for payment realization under Letter of Credit (LC)',
      'Track incoming accounts receivables (AR) and payables (AP) balances',
      'Ensure your bank issues the electronic Bank Realization Certificate (eBRC) for RBI compliance',
      'Claim export subsidies and duty drawbacks under Indian incentive schemes'
    ]
  }
];

const DOCUMENTS_DIRECTORY = [
  {
    name: 'Import Export Code (IEC)',
    issuer: 'DGFT (Directorate General of Foreign Trade)',
    duration: '1 Day (Online)',
    fee: 'Rs. 500',
    importance: 'Mandatory',
    description: 'A unique 10-digit code issued by DGFT, required for all commercial import and export activities in India.'
  },
  {
    name: 'RCMC Registration',
    issuer: 'EPCs / Commodity Boards (e.g., SpiceBoard)',
    duration: '7 - 10 Days',
    fee: 'Rs. 5,000 - 15,000',
    importance: 'Highly Recommended',
    description: 'Registration Cum Membership Certificate, necessary to claim government export benefits, incentives, and customs duty drawbacks.'
  },
  {
    name: 'Authorized Dealer (AD) Code',
    issuer: 'Your Commercial Bank',
    duration: '2 - 3 Days',
    fee: 'Free',
    importance: 'Mandatory',
    description: 'A 14-digit code provided by your bank that must be registered with Customs at every port from which you ship, enabling legal foreign currency inflows.'
  },
  {
    name: 'Phytosanitary Certificate',
    issuer: 'Plant Quarantine Department, Gov of India',
    duration: '2 - 3 Days',
    fee: 'Nominal online fees',
    importance: 'Mandatory (Agricultural Goods)',
    description: 'A certificate verifying that plant, spice, or agricultural shipments are free from regulated pests and conform to destination plant health rules.'
  },
  {
    name: 'ICEGATE Registration',
    issuer: 'Indian Customs (CBIC)',
    duration: '1 Day',
    fee: 'Free',
    importance: 'Mandatory',
    description: 'Registration on the Indian Customs EDI Gateway, essential for online filing of Shipping Bills, custom duty payments, and tracking clearance.'
  },
  {
    name: 'Certificate of Origin (COO)',
    issuer: 'Export promotion agencies / online DGFT',
    duration: '1 - 2 Days',
    fee: 'Rs. 100 - 500',
    importance: 'Mandatory (for FTA Benefits)',
    description: 'An official document certifying the country in which the goods were manufactured, vital for claiming lower import duties under FTAs like India-UAE CEPA.'
  }
];

const OFFICIAL_PORTALS = [
  {
    name: 'DGFT Portal',
    url: 'https://www.dgft.gov.in',
    purpose: 'IEC applications, export incentives lookup, trade policy guides, and online COO filings.',
    tag: 'licensing'
  },
  {
    name: 'ICEGATE Gateway',
    url: 'https://www.icegate.gov.in',
    purpose: 'Filing Shipping Bills/Bills of Entry, customs cargo clearance tracking, and AD Code port setup.',
    tag: 'customs'
  },
  {
    name: 'CBIC Customs',
    url: 'https://www.cbic.gov.in',
    purpose: 'HS code search, MFN/standard import tariff schedules, and current export control updates.',
    tag: 'regulations'
  },
  {
    name: 'SpiceBoard India',
    url: 'http://www.indianspices.com',
    purpose: 'Mandatory exporter registration, phytosanitary test guidelines, and crop output research.',
    tag: 'commodity'
  },
  {
    name: 'Indian Trade Portal',
    url: 'https://www.indiantradeportal.in',
    purpose: 'Instant lookup of destination import tariffs, trade agreements preferences, and country rules.',
    tag: 'intelligence'
  }
];

const FAQ_ITEMS = [
  {
    q: 'What is the absolute first step for a complete beginner in India?',
    a: 'Register your business legal entity (even a simple Sole Proprietorship works) and obtain a GSTIN. Once you have a GST number and a business bank current account, you can apply for an Import Export Code (IEC) online at the DGFT portal which takes under 1 hour and costs just Rs 500.'
  },
  {
    q: 'How does India-UAE CEPA benefit exporters?',
    a: 'The Comprehensive Economic Partnership Agreement (CEPA) reduces or eliminates import tariffs entirely (often to 0% vs standard 5% standard MFN rates) on thousands of products, including agricultural spices. To claim this, you must apply for a preferential "Certificate of Origin" from the DGFT portal before cargo customs filing.'
  },
  {
    q: 'What is an AD Code registration and why is it separate?',
    a: 'An Authorized Dealer (AD) Code is assigned to your bank by the RBI. Merely having an AD code is not enough; you must register this code with Customs at every specific port (e.g., Chennai Sea Port, Nhava Sheva, or Delhi Air Cargo) you intend to ship from. This links your port customs declarations directly with bank realization records.'
  },
  {
    q: 'How does a beginner verify foreign buyers and secure payments?',
    a: 'Always trade under **Letter of Credit (LC)** or advance payment terms (e.g. 30% advance, 70% against BL scan) to minimize credit defaults. You can also purchase credit insurance from **ECGC (Export Credit Guarantee Corporation of India)** to secure receivables against foreign counterparty bankruptcy.'
  }
];

export default function KnowledgeBase() {
  const [activeTab, setActiveTab] = useState<'journey' | 'docs' | 'portals' | 'faq'>('journey');
  const [searchDoc, setSearchDoc] = useState('');

  const filteredDocs = DOCUMENTS_DIRECTORY.filter((d) =>
    d.name.toLowerCase().includes(searchDoc.toLowerCase()) ||
    d.issuer.toLowerCase().includes(searchDoc.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-indigo-600 to-slate-950 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs tracking-wider uppercase">
            <Compass className="w-4 h-4 text-blue-400" />
            <span>Newbie Trade Guide</span>
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Indian Import/Export Handbook</h1>
            <p className="text-slate-300 text-sm max-w-2xl font-light">
              Master step-by-step procedures, acquire mandatory trade licenses, search official Indian portals, and navigate customs EDI portals.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Selector Bar */}
      <div className="flex border-b border-slate-200 bg-white p-1 rounded-2xl shadow-sm border max-w-xl mx-auto flex-wrap">
        {[
          { id: 'journey', title: 'Journey Map', icon: Compass },
          { id: 'docs', title: 'Licenses Directory', icon: FileText },
          { id: 'portals', title: 'Official Portals', icon: Globe },
          { id: 'faq', title: 'Newbie FAQ', icon: BookOpen }
        ].map((t) => {
          const IconComponent = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                isActive
                  ? 'bg-slate-900 text-white font-bold shadow-md shadow-slate-950/10'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{t.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab viewport */}
      <div className="animate-fade-in">
        {activeTab === 'journey' && (
          /* Step-by-Step Journey map timeline */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h3 className="font-bold text-slate-800 text-sm leading-none">Indian Exporter/Importer Journey Map</h3>
                <span className="text-xs text-slate-400 mt-1 block">Chronological milestones from registry setup to currency payout realization</span>
              </div>

              <div className="space-y-8 relative pl-6 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                {JOURNEY_STEPS.map((step, idx) => (
                  <div key={idx} className="relative flex flex-col md:flex-row gap-4 text-sm hover:translate-x-0.5 transition-transform duration-200 group">
                    {/* Node circle wrapper */}
                    <div className="absolute -left-6.5 top-0.5 w-6 h-6 rounded-full bg-slate-900 border-4 border-white text-white flex items-center justify-center text-[10px] font-bold shadow-md group-hover:scale-110 transition-transform">
                      {idx + 1}
                    </div>

                    <div className="md:w-1/4 shrink-0 space-y-1">
                      <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none block">{step.phase}</span>
                      <h4 className="font-bold text-slate-800 text-sm leading-tight mt-1">{step.title}</h4>
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded border mt-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{step.duration}</span>
                      </span>
                    </div>

                    <div className="flex-1 space-y-3.5 bg-slate-50/50 hover:bg-slate-50 p-4 border border-slate-200 rounded-2xl transition-colors">
                      <p className="text-xs text-slate-500 font-light leading-relaxed">{step.description}</p>
                      
                      <div className="space-y-1.5 pt-2 border-t border-slate-200/50">
                        {step.tasks.map((task, taskIdx) => (
                          <div key={taskIdx} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{task}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'docs' && (
          /* Licenses documents checklists catalog */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm leading-none font-bold">Mandatory Indian Trade Licenses</h3>
                  <span className="text-xs text-slate-400 mt-1 block">Overview of required certificates, issuing agencies, fees, and acquisition time</span>
                </div>
                <div className="relative w-full sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search license, agency..."
                    value={searchDoc}
                    onChange={(e) => setSearchDoc(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:border-blue-500 focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-5 border border-slate-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all space-y-4 bg-white flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">
                          {doc.name}
                        </h4>
                        <span className="text-[9px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded uppercase">
                          {doc.importance}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-semibold leading-none">Issuer: {doc.issuer}</p>
                      <p className="text-xs text-slate-500 font-light leading-relaxed pt-1">{doc.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-600">
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Acquisition Time</span>
                        <p className="text-slate-700 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{doc.duration}</span>
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Official Govt Fee</span>
                        <p className="text-slate-700 mt-0.5 font-bold">{doc.fee}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'portals' && (
          /* Official port redirection cards */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h3 className="font-bold text-slate-800 text-sm leading-none">Official Government Trade Portals</h3>
                <span className="text-xs text-slate-400 mt-1 block">Hand-curated portals and portals for filing compliance and obtaining tariff reliefs</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {OFFICIAL_PORTALS.map((portal, idx) => (
                  <a
                    key={idx}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-5 border border-slate-200 rounded-2xl hover:border-slate-300 hover:bg-slate-50/50 flex flex-col justify-between gap-4 transition-all shadow-sm group hover:scale-[1.01]"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{portal.tag}</span>
                        <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors leading-none">
                        {portal.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-light leading-relaxed pt-1">{portal.purpose}</p>
                    </div>
                    <span className="text-[10px] text-blue-600 font-bold hover:underline flex items-center gap-1">
                      <span>Visit {portal.name.split(' ')[0]}</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          /* Newbie FAQ Accordion cards */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-800 text-sm leading-none">Exporter/Importer FAQ Corner</h3>
                <span className="text-xs text-slate-400 mt-1 block">Common queries resolved for beginners navigating global trade boundaries</span>
              </div>

              <div className="space-y-4">
                {FAQ_ITEMS.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-5 border border-slate-200 rounded-2xl space-y-2 bg-slate-50/20"
                  >
                    <h4 className="font-bold text-slate-800 text-sm flex items-start gap-2.5">
                      <QuestionIcon className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{faq.q}</span>
                    </h4>
                    <p className="text-xs text-slate-600 font-light leading-relaxed pl-7 border-l-2 border-blue-500/30">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
