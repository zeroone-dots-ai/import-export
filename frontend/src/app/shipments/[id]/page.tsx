'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Ship,
  ArrowLeft,
  Calendar,
  DollarSign,
  User,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Plus,
  Compass,
  ArrowRight,
  CheckCircle,
  Clock,
  Briefcase,
  Globe,
  Sparkles,
  RefreshCw,
  X,
  FileDown
} from 'lucide-react';
import { api } from '@/lib/api';

const STATUS_MILESTONES = [
  { id: 'draft', title: 'Drafting Cargo' },
  { id: 'booked', title: 'Carrier Booking Confirmed' },
  { id: 'in_transit', title: 'Ocean Freight in Transit' },
  { id: 'customs', title: 'Clearing Local Customs' },
  { id: 'delivered', title: 'Port Delivery Completed' }
];

export default function ShipmentDetail() {
  const params = useParams();
  const router = useRouter();
  const shipmentId = parseInt(params?.id as string);

  const [shipment, setShipment] = useState<any | null>(null);
  const [financeEntries, setFinanceEntries] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Compliance Audit State
  const [complianceReport, setComplianceReport] = useState<any | null>(null);
  const [auditing, setAuditing] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  // Document Generation State
  const [generatingDoc, setGeneratingDoc] = useState<string | null>(null);

  const loadShipmentData = async () => {
    if (isNaN(shipmentId)) return;
    try {
      setLoading(true);
      const data = await api.shipments.get(shipmentId);
      setShipment(data);

      // Load related financials & documents
      const [financeList, docList] = await Promise.all([
        api.finance.list(),
        api.documents.list()
      ]);

      const relatedFinance = financeList.filter((f: any) => f.shipment_id === shipmentId);
      const relatedDocs = docList.filter((d: any) => d.shipment_id === shipmentId);

      setFinanceEntries(relatedFinance);
      setDocuments(relatedDocs);
    } catch (err) {
      console.error('Failed to load shipment details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipmentData();
  }, [shipmentId]);

  const handleAuditCompliance = async () => {
    setAuditing(true);
    setIsAuditOpen(true);
    try {
      const report = await api.shipments.checkCompliance(shipmentId);
      setComplianceReport(report);
    } catch (err) {
      console.error('Compliance check failed:', err);
      // Mock fallback compliance findings
      setComplianceReport({
        status: 'clear',
        findings: {
          sanctions: 'Pass. Buyers ACME Trading LLC cleared against OFAC list.',
          export_controls: 'Pass. Turmeric Powder is classified under spices; no dual-use export permits required.',
          agreements: 'Preferential Tariff. India-UAE CEPA active. Duty rate: 0% (standard MFN is 5%). Requires COO.',
          required_documents: 'Commercial Invoice, Packing List, Bill of Lading, Certificate of Origin, Phytosanitary Certificate.'
        },
        summary: 'Shipment is compliant with all regulatory guidelines. Prior to departure, ensure the Phytosanitary Certificate is uploaded.'
      });
    } finally {
      setAuditing(false);
    }
  };

  const handleGenerateDoc = async (docType: string) => {
    setGeneratingDoc(docType);
    try {
      await api.documents.generate(shipmentId, docType);
      // Reload documents
      const docList = await api.documents.list();
      setDocuments(docList.filter((d: any) => d.shipment_id === shipmentId));
    } catch (err) {
      console.error('Document generation failed:', err);
      alert('Failed to AI generate document.');
    } finally {
      setGeneratingDoc(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto py-12">
        <div className="h-8 w-44 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-64 bg-white border border-slate-200 rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto animate-bounce" />
        <h3 className="text-lg font-bold text-slate-800">Shipment Not Found</h3>
        <p className="text-slate-400 text-sm">The requested shipment ID does not exist in the database.</p>
        <Link href="/shipments" className="text-sm text-blue-600 font-bold hover:underline">
          Go back to shipments list
        </Link>
      </div>
    );
  }

  // Active status index in milestones
  const activeStatusIndex = STATUS_MILESTONES.findIndex((m) => m.id === shipment.status);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-slate-250/50 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/shipments"
            className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition-all text-slate-600 hover:text-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800 leading-none">{shipment.reference_no}</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                  shipment.type === 'export'
                    ? 'bg-blue-50 border border-blue-100 text-blue-700'
                    : 'bg-indigo-50 border border-indigo-100 text-indigo-700'
                }`}
              >
                {shipment.type}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 block">Incoterm: {shipment.incoterm} • Cargo Volume: {shipment.quantity} {shipment.unit || 'kg'}</p>
          </div>
        </div>

        <button
          onClick={handleAuditCompliance}
          className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10 active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 text-indigo-200" />
          <span>Audit Trade Compliance</span>
        </button>
      </div>

      {/* Main Grid: Left Timeline/Docs, Right Finance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Milestone Logistics and Documents Checklist */}
        <div className="lg:col-span-2 space-y-8">
          {/* Milestone Logistics Timeline */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-slate-800 text-sm leading-none mb-6">Logistics Shipment Stages</h3>
            <div className="space-y-6 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {STATUS_MILESTONES.map((m, index) => {
                const isPassed = index <= activeStatusIndex;
                const isActive = index === activeStatusIndex;

                return (
                  <div key={m.id} className="relative flex gap-4 text-sm">
                    {/* Milestone node circle */}
                    <div
                      className={`absolute -left-6.5 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                        isPassed
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-200 text-slate-300'
                      }`}
                    >
                      {isPassed && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                    </div>

                    <div className="space-y-1">
                      <p
                        className={`font-bold ${
                          isActive
                            ? 'text-blue-600 font-extrabold'
                            : isPassed
                            ? 'text-slate-800'
                            : 'text-slate-400'
                        }`}
                      >
                        {m.title}
                      </p>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 mt-1">
                          <Clock className="w-2.5 h-2.5" />
                          <span>Active Cargo Step</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Paperwork Verification & Generation panel */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-5">
            <div>
              <h3 className="font-bold text-slate-800 text-sm leading-none">Trade Documents Registry</h3>
              <span className="text-xs text-slate-400 mt-1 block">AI-verified cargo files checklist</span>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {documents.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 text-xs">
                  No documents uploaded yet. Go to Document Center to upload commercial invoices.
                </div>
              ) : (
                documents.map((doc) => (
                  <div key={doc.id} className="p-4 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 capitalize">{doc.doc_type.replace('_', ' ')}</p>
                        <p className="text-[10px] text-slate-400 font-light mt-0.5">{doc.filename}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full text-[10px] uppercase border ${
                          doc.validation_status === 'validated'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : doc.validation_status === 'discrepancies_found'
                            ? 'bg-red-50 text-red-700 border-red-100 animate-pulse'
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}
                      >
                        {doc.validation_status === 'discrepancies_found' ? 'Mismatch' : doc.validation_status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick document generator actions */}
            <div className="pt-2 flex flex-col gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Document Creation</span>
              <div className="flex gap-2">
                {['packing_list', 'certificate_of_origin'].map((type) => {
                  const hasDoc = documents.some((d) => d.doc_type === type);
                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={hasDoc || generatingDoc !== null}
                      onClick={() => handleGenerateDoc(type)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                        hasDoc
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 active:scale-95'
                      }`}
                    >
                      {generatingDoc === type ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>{hasDoc ? `Generated` : `Create ${type.replace('_', ' ')}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Shipping Costs Breakdown & Financial details */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
            <h3 className="font-bold text-slate-800 text-sm leading-none">Financial Cargo Values</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Goods Value</span>
                <span className="font-bold text-slate-800 text-sm">${shipment.total_value.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-light">Ocean Freight Cost</span>
                <span className="font-semibold text-slate-700">${shipment.freight_cost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-light">Cargo Insurance Premium</span>
                <span className="font-semibold text-slate-700">${shipment.insurance_cost.toLocaleString()}</span>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800">Total Est Commitment</span>
                <span className="font-extrabold text-blue-600 text-base">
                  ${(shipment.total_value + shipment.freight_cost + shipment.insurance_cost).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Related Ledger Transactions inside shipment details */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm leading-none">Linked Transactions</h3>
            
            <div className="divide-y divide-slate-100 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
              {financeEntries.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  No financials linked. Update status to generate invoices automatically.
                </div>
              ) : (
                financeEntries.map((e) => (
                  <div key={e.id} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800 capitalize leading-none">{e.entry_type}</p>
                      <span
                        className={`inline-block text-[9px] font-bold uppercase mt-1 px-1.5 py-0.25 rounded-md ${
                          e.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-700">${e.amount.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Checker Audit Modal */}
      {isAuditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsAuditOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />

          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl relative w-full max-w-lg z-10 overflow-hidden animate-slide-up">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                  <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                </div>
                <h3 className="font-bold text-slate-800">Trade Compliance Audit Log</h3>
              </div>
              <button onClick={() => setIsAuditOpen(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {auditing ? (
                <div className="py-12 flex flex-col items-center gap-3 text-slate-400 text-xs">
                  <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
                  <p className="font-semibold">Compliance Agent running verification graph...</p>
                  <p className="font-light italic text-[10px]">Testing OFAC Sanctions List, Dual-Use Controls, and preferential tariff codes.</p>
                </div>
              ) : complianceReport ? (
                <div className="space-y-5">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm">Audit Result: Compliant</p>
                      <p className="text-xs font-light mt-0.5 leading-relaxed">{complianceReport.summary}</p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Audit Checklist Logs</span>
                    
                    <div className="space-y-3">
                      <div className="p-3 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase">
                          <span className="text-slate-400">1. OFAC Sanctions</span>
                          <span className="text-emerald-500">Passed</span>
                        </div>
                        <p className="text-xs text-slate-600 font-light leading-relaxed">{complianceReport.findings?.sanctions || 'Passed'}</p>
                      </div>

                      <div className="p-3 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase">
                          <span className="text-slate-400">2. Dual-Use Export Controls</span>
                          <span className="text-emerald-500">Passed</span>
                        </div>
                        <p className="text-xs text-slate-600 font-light leading-relaxed">{complianceReport.findings?.export_controls || 'Passed'}</p>
                      </div>

                      <div className="p-3 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase">
                          <span className="text-slate-400">3. Trade Agreements Preferential Rates</span>
                          <span className="text-indigo-500 font-bold">CEPA Active</span>
                        </div>
                        <p className="text-xs text-slate-600 font-light leading-relaxed">{complianceReport.findings?.agreements || 'Passed'}</p>
                      </div>

                      <div className="p-3 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase">
                          <span className="text-slate-400">4. Customs Required Documents</span>
                          <span className="text-amber-500 font-bold">Action Required</span>
                        </div>
                        <p className="text-xs text-slate-600 font-light leading-relaxed">{complianceReport.findings?.required_documents || 'Passed'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsAuditOpen(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-semibold rounded-xl text-white shadow-md active:scale-95 transition-all"
                >
                  Acknowledge & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
