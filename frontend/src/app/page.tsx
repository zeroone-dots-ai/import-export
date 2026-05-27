'use client';

import React from 'react';
import Link from 'next/link';
import {
  Ship,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Compass,
  FileText,
  TrendingUp,
  Database,
  Globe,
  Bot,
  Zap,
  CheckCircle2,
  Clock,
  Layers
} from 'lucide-react';

const MULTI_AGENTS = [
  {
    icon: ShieldCheck,
    title: 'Compliance Pipeline Agent',
    description: 'A multi-node LangGraph agent that cross-references shipment entities against OFAC sanctions lists, checks dual-use goods export controls, and audits tariff exceptions.'
  },
  {
    icon: FileText,
    title: 'Document Intelligence Agent',
    description: 'Extracts structured information from commercial invoices and packing lists via OCR. Compares values directly against active cargo bookings to flag data mismatches before customs filing.'
  },
  {
    icon: Compass,
    title: 'HS Tariff Classifier Agent',
    description: 'Analyzes raw product descriptions and botanical properties to dynamically classify global HS codes with confidence ratings, mapping import duty guidelines.'
  },
  {
    icon: TrendingUp,
    title: 'Agentic Business Insights',
    description: 'Queries private database metrics—shipment margins, shipping times, invoice realization delays—to generate plain-language, actionable opportunities and bottlenecks risks.'
  }
];

const DATA_LEVERAGE_POINTS = [
  {
    title: 'Your Private Enterprise Ledger',
    description: 'We query your local product catalog, historic shipping routes, and financial receivables to map your baseline operational footprint.',
    dataTypes: ['Products Cost Ledger', 'Historic Shipping Lanes', 'Invoices & Payables']
  },
  {
    title: 'Global Trade Intelligence Data',
    description: 'We connect your profile with international trade regulations, multi-nation Free Trade Agreements (e.g. India-UAE CEPA), and EU crop pesticide updates.',
    dataTypes: ['OFAC Sanctions Lists', 'FTA Preferential Tariffs', 'European Commission MRLs']
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden flex flex-col justify-between">
      {/* Background Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Hero Section Container */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-12 md:py-20 space-y-20 flex-1 flex flex-col justify-center">
        
        {/* Main Hero Header */}
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 font-semibold text-xs tracking-wider uppercase rounded-full">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>The Trade Operating System for SMEs</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-blue-400 leading-[1.1] pb-1">
            Accelerating Global Trade with Agentic AI
          </h1>
          
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto font-light leading-relaxed">
            TradeFlow replaces paper friction, border custom risks, and tariff delays with LangGraph AI agents. Onboard your company, catalog products, manage shipments, and verify compliance in one unified console.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
            >
              <span>Launch Trade Console</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/knowledgebase"
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <span>Explore Trade Guide</span>
            </Link>
          </div>
        </div>

        {/* Section 1: Who We Are & What We Do */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-8 border-t border-slate-800/80">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block">WHO WE ARE</span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-tight">
                Empowering SMEs to Conquer International Trade
              </h2>
            </div>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              International trade is historically dominated by large conglomerates with dedicated customs brokers, legal counsel, and logistics analysts. Small and medium enterprises (SMEs) are frequently bogged down by document errors, sanction checks, and unoptimized tariff structures.
            </p>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              **TradeFlow** democratizes global trade. We provide SMEs with a cohesive, AI-powered system of record and execution, turning administrative border clearance bottlenecks into a seamless, high-velocity digital experience.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 border border-slate-800 bg-slate-950/40 rounded-xl space-y-1">
                <p className="text-xl font-extrabold text-blue-400">90%</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Manual Labor Saved</p>
              </div>
              <div className="p-4 border border-slate-800 bg-slate-950/40 rounded-xl space-y-1">
                <p className="text-xl font-extrabold text-blue-400">0%</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Customs Delays</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Our Agentic Network</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MULTI_AGENTS.map((agent, i) => {
                const IconComp = agent.icon;
                return (
                  <div key={i} className="p-4 border border-slate-800 bg-slate-950/30 rounded-2xl flex flex-col gap-2 hover:border-slate-700/60 hover:bg-slate-950/60 transition-all">
                    <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-900 flex items-center justify-center text-blue-400">
                      <IconComp className="w-4.5 h-4.5" />
                    </div>
                    <h4 className="font-bold text-slate-200 text-xs leading-none">{agent.title}</h4>
                    <p className="text-[11px] text-slate-400 font-light leading-relaxed">{agent.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Data Intelligence Layer */}
        <div className="bg-gradient-to-b from-slate-950/60 to-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-8 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">DATA INTELLIGENCE</span>
            <h3 className="text-2xl font-bold tracking-tight text-white leading-tight">
              Leveraging Private & Global Data in Unison
            </h3>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Our system merges your private business transaction history with official global datasets at runtime. This unique combination feeds our LangGraph agent nodes to deliver predictive insights that accelerate your trade pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {DATA_LEVERAGE_POINTS.map((point, idx) => (
              <div key={idx} className="p-5 border border-slate-800 bg-slate-900/40 rounded-2xl space-y-4 hover:border-slate-700 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-900 text-blue-400 flex items-center justify-center">
                    {idx === 0 ? <Database className="w-4.5 h-4.5" /> : <Globe className="w-4.5 h-4.5" />}
                  </div>
                  <h4 className="font-bold text-slate-200 text-sm leading-none">{point.title}</h4>
                </div>

                <p className="text-xs text-slate-400 font-light leading-relaxed">{point.description}</p>
                
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Leveraged Datasets</span>
                  <div className="flex flex-wrap gap-1.5">
                    {point.dataTypes.map((dt) => (
                      <span key={dt} className="text-[10px] bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded font-medium">
                        {dt}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 bg-gradient-to-r from-blue-950/20 to-indigo-950/20 border border-blue-900/35 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400 shadow-md">
                <Zap className="w-5 h-5 text-blue-400 animate-bounce" />
              </div>
              <div className="space-y-0.5 text-left">
                <p className="font-bold text-slate-200 text-sm">Empower your supply chain today</p>
                <p className="text-[11px] text-slate-400 font-light">Onboard your enterprise in 2 minutes and launch mock AI agents instantly.</p>
              </div>
            </div>
            
            <Link
              href="/dashboard"
              className="w-full md:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold rounded-xl text-white shadow-md active:scale-95 transition-all text-center"
            >
              Enter Trade Console
            </Link>
          </div>
        </div>
      </main>

      {/* Sleek Footer */}
      <footer className="py-6 border-t border-slate-800/60 bg-slate-950/40 text-center text-slate-500 text-xs mt-12">
        <p>© 2026 TradeFlow Inc. All rights reserved. Powered by LangGraph + Anthropic Claude.</p>
      </footer>
    </div>
  );
}
