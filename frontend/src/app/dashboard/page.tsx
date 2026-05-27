'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Ship,
  FileText,
  AlertTriangle,
  ChevronRight,
  Plus,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Bot
} from 'lucide-react';
import { api } from '@/lib/api';

interface DashboardStats {
  activeShipments: number;
  openReceivables: number;
  pendingDocs: number;
  complianceAlerts: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    activeShipments: 0,
    openReceivables: 0,
    pendingDocs: 0,
    complianceAlerts: 2 // Mock alerts
  });
  const [shipments, setShipments] = useState<any[]>([]);
  const [financeEntries, setFinanceEntries] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [shipmentList, financeList, insightList] = await Promise.all([
        api.shipments.list(),
        api.finance.list(),
        api.insights.list()
      ]);

      // Calculate stats
      const active = shipmentList.filter((s: any) => ['booked', 'in_transit', 'customs'].includes(s.status)).length;
      
      const arTotal = financeList
        .filter((f: any) => f.entry_type === 'receivable' && f.status !== 'paid')
        .reduce((sum: number, f: any) => sum + f.amount, 0);

      // We had 12 documents in seed, let's assume pending count is documents with 'pending' or 'discrepancies_found'
      let pendingDocsCount = 0;
      try {
        const docs = await api.documents.list();
        pendingDocsCount = docs.filter((d: any) => ['pending', 'discrepancies_found'].includes(d.validation_status)).length;
      } catch {
        pendingDocsCount = 4; // Mock fallback
      }

      setStats({
        activeShipments: active,
        openReceivables: arTotal,
        pendingDocs: pendingDocsCount,
        complianceAlerts: 2
      });

      setShipments(shipmentList.slice(0, 5)); // Show top 5 shipments
      setFinanceEntries(financeList.slice(0, 5)); // Show recent financials
      setInsights(insightList.slice(0, 3)); // Show top 3 insights
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-indigo-600 to-slate-950 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs tracking-wider uppercase">
            <Sparkles className="w-4 h-4 animate-spin animate-duration-10000" />
            <span>AI Platform Online</span>
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Spice Route Exports Pvt Ltd</h1>
            <p className="text-slate-300 text-sm md:text-base max-w-2xl font-light">
              Welcome back, Rajesh. Your supply chain currently operates across 3 active trade lanes with 5 products tracked.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/shipments"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-blue-600/10 active:scale-95 transition-all text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Trade Shipment</span>
            </Link>
            <button
              onClick={fetchDashboardData}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 text-slate-300 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Active Shipments */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md hover:border-slate-300/80 transition-all group">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 tracking-wide uppercase">Active Shipments</span>
            {loading ? (
              <div className="h-8 w-12 bg-slate-100 rounded-md animate-pulse" />
            ) : (
              <h3 className="text-2xl font-bold text-slate-800 leading-none">{stats.activeShipments}</h3>
            )}
            <p className="text-[10px] text-blue-500 font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>In transit or customs</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
            <Ship className="w-6 h-6 text-blue-600" />
          </div>
        </div>

        {/* KPI 2: Open Receivables */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md hover:border-slate-300/80 transition-all group">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 tracking-wide uppercase">Open Receivables</span>
            {loading ? (
              <div className="h-8 w-24 bg-slate-100 rounded-md animate-pulse" />
            ) : (
              <h3 className="text-2xl font-bold text-slate-800 leading-none">
                ${stats.openReceivables.toLocaleString()}
              </h3>
            )}
            <p className="text-[10px] text-emerald-500 font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Due in next 90 days</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center transition-colors">
            <DollarSign className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        {/* KPI 3: Pending Documents */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md hover:border-slate-300/80 transition-all group">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 tracking-wide uppercase">Pending Documents</span>
            {loading ? (
              <div className="h-8 w-12 bg-slate-100 rounded-md animate-pulse" />
            ) : (
              <h3 className="text-2xl font-bold text-slate-800 leading-none">{stats.pendingDocs}</h3>
            )}
            <p className="text-[10px] text-amber-500 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Requires validation / fix</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 group-hover:bg-amber-100 flex items-center justify-center transition-colors">
            <FileText className="w-6 h-6 text-amber-600" />
          </div>
        </div>

        {/* KPI 4: Compliance Alerts */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md hover:border-slate-300/80 transition-all group">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 tracking-wide uppercase">Compliance Alerts</span>
            {loading ? (
              <div className="h-8 w-12 bg-slate-100 rounded-md animate-pulse" />
            ) : (
              <h3 className="text-2xl font-bold text-slate-800 leading-none">{stats.complianceAlerts}</h3>
            )}
            <p className="text-[10px] text-red-500 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Regulatory risks flagged</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 group-hover:bg-red-100 flex items-center justify-center transition-colors">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>

      {/* Main Content Layout Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Shipment Tracking & Activity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Shipment Table Container */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-bold text-slate-800 leading-none">Shipments Overview</h3>
                <span className="text-xs text-slate-400 mt-1 block">Recently updated trade orders</span>
              </div>
              <Link
                href="/shipments"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-10 bg-slate-50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : shipments.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No shipments found.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 bg-slate-50/20">
                      <th className="px-6 py-4">Reference</th>
                      <th className="px-6 py-4">Lanes & Route</th>
                      <th className="px-6 py-4">Value</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map((s) => (
                      <tr
                        key={s.id}
                        className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors text-sm group"
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-blue-600">
                          <Link href={`/shipments/${s.id}`}>{s.reference_no}</Link>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">{s.origin_country}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-semibold text-slate-700">{s.destination_country}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          ${s.total_value.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              s.status === 'delivered'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : s.status === 'in_transit'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                : s.status === 'customs'
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : s.status === 'booked'
                                ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                s.status === 'delivered'
                                  ? 'bg-emerald-500'
                                  : s.status === 'in_transit'
                                  ? 'bg-indigo-500'
                                  : s.status === 'customs'
                                  ? 'bg-amber-500'
                                  : s.status === 'booked'
                                  ? 'bg-blue-500'
                                  : 'bg-slate-400'
                              }`}
                            />
                            <span className="capitalize">{s.status.replace('_', ' ')}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Recent Financial Transactions ledger */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-bold text-slate-800 leading-none">Recent Finance</h3>
                <span className="text-xs text-slate-400 mt-1 block">Receivables & payables registry</span>
              </div>
              <Link
                href="/finance"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Financial Ledger</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-10 bg-slate-50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : financeEntries.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No finance entries found.</div>
              ) : (
                financeEntries.map((e) => (
                  <div key={e.id} className="p-5 flex items-center justify-between hover:bg-slate-50/30 transition-all">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                          e.entry_type === 'receivable'
                            ? 'bg-emerald-50 text-emerald-600'
                            : e.entry_type === 'payable'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {e.entry_type === 'receivable' ? 'AR' : 'AP'}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{e.description}</p>
                        <p className="text-xs text-slate-400">{e.counterparty_name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-bold text-sm ${
                          e.entry_type === 'receivable' ? 'text-slate-800' : 'text-slate-800'
                        }`}
                      >
                        ${e.amount.toLocaleString()}
                      </p>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          e.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : e.status === 'overdue'
                            ? 'bg-red-50 text-red-700 animate-pulse'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {e.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: AI Insights panel */}
        <div className="space-y-8">
          <div className="bg-gradient-to-b from-white to-slate-50 border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50 rounded-full blur-2xl -z-10 pointer-events-none" />
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/10">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 leading-none">AI Business Insights</h3>
                <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wide mt-1 block">
                  Agentic Analysis
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : insights.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl">
                  Seeding or executing Agentic Insights. Head over to Profile to generate!
                </div>
              ) : (
                insights.map((ins, index) => (
                  <div
                    key={index}
                    className="p-4 bg-white border border-slate-200/80 rounded-xl shadow-sm flex flex-col gap-2 hover:border-slate-300 hover:shadow transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          ins.type === 'opportunity'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ins.type === 'risk'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {ins.type}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">Confidence {Math.round(ins.confidence * 100)}%</span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">{ins.title}</h4>
                    <p className="text-xs text-slate-500 font-light leading-relaxed">{ins.content}</p>
                    {ins.actionable_step && (
                      <div className="mt-2 pt-2 border-t border-slate-100 flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide">
                          Action Required
                        </span>
                        <p className="text-xs text-slate-600 font-medium italic">{ins.actionable_step}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <Link
              href="/assistant"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all text-white border border-slate-800"
            >
              <Bot className="w-4 h-4 text-blue-400" />
              <span>Discuss Metrics in Chat</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
