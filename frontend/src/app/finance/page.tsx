'use client';

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CheckCircle,
  HelpCircle,
  Clock,
  Briefcase,
  Search,
  Filter,
  RefreshCw,
  Plus
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { api } from '@/lib/api';

export default function Finance() {
  const [entries, setEntries] = useState<any[]>([]);
  const [cashflowData, setCashflowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Stats
  const [totalAR, setTotalAR] = useState(0);
  const [totalAP, setTotalAP] = useState(0);
  const [overdueAR, setOverdueAR] = useState(0);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      const [entriesList, cashflowRes] = await Promise.all([
        api.finance.list(),
        api.finance.getCashflow()
      ]);

      setEntries(entriesList);

      // Process cashflow into recharts format
      if (cashflowRes && cashflowRes.projections) {
        const chartData = Object.entries(cashflowRes.projections).map(([date, values]: any) => ({
          name: date,
          Receivables: values.receivables || 0,
          Payables: values.payables || 0,
          Net: values.net || 0
        }));
        setCashflowData(chartData);
      } else {
        // Fallback mock recharts cashflow
        setCashflowData([
          { name: 'June 2024', Receivables: 16000, Payables: 5000 },
          { name: 'July 2024', Receivables: 35000, Payables: 800 },
          { name: 'August 2024', Receivables: 41600, Payables: 4500 }
        ]);
      }

      // Calculate stats
      const openAR = entriesList
        .filter((e: any) => e.entry_type === 'receivable' && e.status !== 'paid')
        .reduce((sum: number, e: any) => sum + e.amount, 0);

      const openAP = entriesList
        .filter((e: any) => ['payable', 'freight', 'duty'].includes(e.entry_type) && e.status !== 'paid')
        .reduce((sum: number, e: any) => sum + e.amount, 0);

      const overdue = entriesList
        .filter((e: any) => e.entry_type === 'receivable' && e.status === 'overdue')
        .reduce((sum: number, e: any) => sum + e.amount, 0);

      setTotalAR(openAR);
      setTotalAP(openAP);
      setOverdueAR(overdue);
    } catch (err) {
      console.error('Failed to load financial records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinancialData();
  }, []);

  const handleMarkPaid = async (id: number) => {
    try {
      await api.finance.markPaid(id);
      loadFinancialData();
    } catch (err) {
      console.error('Failed to mark transaction as paid:', err);
    }
  };

  const filteredEntries = entries.filter((e) => {
    const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.counterparty_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = typeFilter === 'all' || 
      (typeFilter === 'receivable' && e.entry_type === 'receivable') ||
      (typeFilter === 'payable' && ['payable', 'freight', 'duty'].includes(e.entry_type));

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Visual open-stats summary grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1: Accounts Receivable */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Open Receivables (AR)</span>
            <h3 className="text-2xl font-bold text-slate-800">${totalAR.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Incoming cash flows</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
            AR
          </div>
        </div>

        {/* KPI 2: Accounts Payable */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Open Payables (AP)</span>
            <h3 className="text-2xl font-bold text-slate-800">${totalAP.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-[10px] text-red-500 font-bold">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Committed cost outflows</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-lg">
            AP
          </div>
        </div>

        {/* KPI 3: Overdue AR */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overdue AR Invoices</span>
            <h3 className="text-2xl font-bold text-red-600">${overdueAR.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-[10px] text-red-500 font-bold animate-pulse">
              <Clock className="w-3.5 h-3.5" />
              <span>Immediate action required</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Clock className="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>

      {/* Grid: 90-Day Cash Flow projection & Ledger table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Financial Ledger Grid */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-bold text-slate-800 leading-none">Financial Ledger Registry</h3>
                <span className="text-xs text-slate-400 mt-1 block">Audit transactions history</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search desc, partner..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:border-blue-500 focus:outline-none bg-white"
                  />
                </div>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 text-xs rounded-lg bg-white focus:outline-none font-semibold text-slate-600"
                >
                  <option value="all">All Types</option>
                  <option value="receivable">Receivables</option>
                  <option value="payable">Payables</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-10 bg-slate-50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : filteredEntries.length === 0 ? (
                <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
                  <DollarSign className="w-12 h-12 text-slate-350" />
                  <span className="font-bold">No ledger transactions found</span>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-150 text-xs font-bold text-slate-400 bg-slate-50/20 uppercase tracking-wider">
                      <th className="px-6 py-4">Transaction Details</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Amount (USD)</th>
                      <th className="px-6 py-4">Due Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEntries.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50/20 transition-colors text-sm">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800 leading-tight">{e.description}</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">{e.counterparty_name}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                              e.entry_type === 'receivable'
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                : e.entry_type === 'payable'
                                ? 'bg-red-50 border-red-100 text-red-700'
                                : e.entry_type === 'freight'
                                ? 'bg-blue-50 border-blue-100 text-blue-700'
                                : 'bg-slate-50 border-slate-250 text-slate-700'
                            }`}
                          >
                            {e.entry_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          ${e.amount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-500">
                          {e.due_date}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {e.status !== 'paid' ? (
                            <button
                              onClick={() => handleMarkPaid(e.id)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-700 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1 active:scale-95"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Pay</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-emerald-500 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                              Paid
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: 90-Day Cash Flow projection Chart using Recharts */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm leading-none">90-Day Cash Flow</h3>
              <span className="text-xs text-slate-400 mt-1 block">Expected receivables vs payables</span>
            </div>

            <div className="h-64 w-full">
              {loading ? (
                <div className="h-full bg-slate-50 rounded-xl animate-pulse" />
              ) : cashflowData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                  Chart projection requires transaction dates.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={cashflowData}
                    margin={{ top: 10, right: 0, left: -25, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                    <Bar dataKey="Receivables" fill="#10b981" radius={[4, 4, 0, 0]} name="Inflow (AR)" />
                    <Bar dataKey="Payables" fill="#ef4444" radius={[4, 4, 0, 0]} name="Outflow (AP)" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
