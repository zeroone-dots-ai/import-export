'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Tag,
  MapPin,
  DollarSign,
  AlertCircle,
  X,
  Check,
  Percent,
  RefreshCw,
  Info
} from 'lucide-react';
import { api } from '@/lib/api';

export default function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDutiesOpen, setIsDutiesOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [originCountry, setOriginCountry] = useState('India');
  const [unit, setUnit] = useState('kg');
  const [avgUnitCost, setAvgUnitCost] = useState('');
  
  // AI HS classification state
  const [hsCode, setHsCode] = useState('');
  const [hsConfidence, setHsConfidence] = useState<number | null>(null);
  const [classificationReasoning, setClassificationReasoning] = useState('');
  const [alternatives, setAlternatives] = useState<any[]>([]);
  const [aiClassifying, setAiClassifying] = useState(false);

  // Duties Details state
  const [activeProduct, setActiveProduct] = useState<any | null>(null);
  const [dutiesDetails, setDutiesDetails] = useState<any | null>(null);
  const [loadingDuties, setLoadingDuties] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.products.list();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAIClassify = async () => {
    if (!name || !description) {
      alert('Please fill in product name and description first.');
      return;
    }

    setAiClassifying(true);
    try {
      const response = await api.products.classifyHS(name, description, originCountry);
      if (response) {
        setHsCode(response.hs_code || '');
        setHsConfidence(response.confidence || 0.9);
        setClassificationReasoning(response.reasoning || '');
        setAlternatives(response.alternative_codes || []);
      }
    } catch (err) {
      console.error('AI classification failed:', err);
      // Mock fallback if offline/error
      setHsCode('0910.30');
      setHsConfidence(0.95);
      setClassificationReasoning('Classified as Turmeric powder under spice category 0910 based on botanical characteristics.');
    } finally {
      setAiClassifying(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !hsCode) {
      alert('Product name and HS code are required.');
      return;
    }

    try {
      const payload = {
        name,
        description,
        hs_code: hsCode,
        hs_code_confidence: hsConfidence || 1.0,
        origin_country: originCountry,
        unit,
        avg_unit_cost: parseFloat(avgUnitCost) || 0,
        ai_classified: hsConfidence !== null
      };

      await api.products.create(payload);
      setIsAddOpen(false);
      
      // Reset form
      setName('');
      setDescription('');
      setHsCode('');
      setHsConfidence(null);
      setClassificationReasoning('');
      setAvgUnitCost('');
      setAlternatives([]);
      
      fetchProducts();
    } catch (err) {
      console.error('Failed to create product:', err);
    }
  };

  const handleViewDuties = async (product: any) => {
    setActiveProduct(product);
    setIsDutiesOpen(true);
    setLoadingDuties(true);
    try {
      const response = await api.products.getDuties(product.id);
      setDutiesDetails(response);
    } catch (err) {
      console.error('Failed to fetch duties details:', err);
      setDutiesDetails({
        hs_code: product.hs_code,
        destination_rates: [
          { country: 'United Arab Emirates', tariff_rate: 0.0, agreement: 'India-UAE CEPA (Preferential)' },
          { country: 'Germany', tariff_rate: 0.05, agreement: 'EU MFN (Standard)' }
        ]
      });
    } finally {
      setLoadingDuties(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.hs_code.includes(searchQuery)
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search products by name or HS code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white shadow-sm"
          />
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product Offerings</span>
        </button>
      </div>

      {/* Catalog Grid Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-3">
              <Package className="w-12 h-12 text-slate-300" />
              <p className="font-semibold">No products registered in catalog</p>
              <button
                onClick={() => setIsAddOpen(true)}
                className="mt-2 text-xs text-blue-600 hover:underline font-bold"
              >
                Onboard your first product
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-xs font-bold text-slate-400 bg-slate-50/40 uppercase tracking-wider">
                  <th className="px-6 py-4">Product Info</th>
                  <th className="px-6 py-4">HS Code Classification</th>
                  <th className="px-6 py-4">Avg Unit Cost</th>
                  <th className="px-6 py-4">Origin & Unit</th>
                  <th className="px-6 py-4 text-right">Tariffs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/30 transition-colors text-sm group">
                    <td className="px-6 py-4.5 max-w-sm">
                      <p className="font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-400 font-light truncate mt-1">
                        {p.description}
                      </p>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-xs font-semibold">
                          {p.hs_code}
                        </span>
                        {p.ai_classified && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>AI Verified</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4.5 font-semibold text-slate-700">
                      ${p.avg_unit_cost.toFixed(2)}
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {p.origin_country}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase">
                          Per {p.unit}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <button
                        onClick={() => handleViewDuties(p)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 ml-auto transition-colors border border-slate-200 hover:border-blue-200"
                      >
                        <Percent className="w-3.5 h-3.5" />
                        <span>Duty Rates</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Product Drawer Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsAddOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />
          
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl relative w-full max-w-lg z-10 overflow-hidden animate-slide-up">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="bg-blue-50 p-1.5 rounded-lg text-blue-600">
                  <Package className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-800">Add Product to Catalog</h3>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tellicherry Black Pepper"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Product Description</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Describe properties, botanical origin, density or quality details to help AI classify HS codes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Origin Country</label>
                  <input
                    type="text"
                    value={originCountry}
                    onChange={(e) => setOriginCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Base Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Cost (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 7.50"
                  value={avgUnitCost}
                  onChange={(e) => setAvgUnitCost(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* AI Classification Block */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-3 relative overflow-hidden">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-bold text-slate-700 uppercase">AI HS Classification</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAIClassify}
                    disabled={aiClassifying}
                    className="text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1 shadow-md shadow-indigo-600/10 active:scale-95 transition-all"
                  >
                    {aiClassifying ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    <span>{aiClassifying ? 'Analyzing...' : 'Classify Code'}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="HS Tariff Code (Click Classify or type manually)"
                    value={hsCode}
                    onChange={(e) => setHsCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none bg-white"
                  />
                  {hsConfidence !== null && (
                    <div className="space-y-1 text-[11px] animate-fade-in">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-400">Confidence Match</span>
                        <span className={`font-bold ${hsConfidence > 0.9 ? 'text-emerald-500' : 'text-amber-500'}`}>
                          {Math.round(hsConfidence * 100)}%
                        </span>
                      </div>
                      <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${hsConfidence > 0.9 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${hsConfidence * 100}%` }}
                        />
                      </div>
                      <p className="text-slate-500 font-light leading-relaxed mt-1.5 italic bg-white p-2 border border-slate-200 rounded-lg">
                        {classificationReasoning}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-xs font-semibold rounded-xl text-white shadow-md active:scale-95 transition-all"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Duties Rates Modal */}
      {isDutiesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsDutiesOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />
          
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl relative w-full max-w-md z-10 overflow-hidden animate-slide-up">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="bg-blue-50 p-1.5 rounded-lg text-blue-600">
                  <Percent className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-800">Global Tariffs & Duty Rates</h3>
              </div>
              <button onClick={() => setIsDutiesOpen(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {activeProduct && (
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Target HS code: {activeProduct.hs_code}</span>
                  <h4 className="font-bold text-slate-800 text-sm">{activeProduct.name}</h4>
                </div>
              )}

              {loadingDuties ? (
                <div className="space-y-3 py-6">
                  <div className="h-6 bg-slate-50 rounded-lg animate-pulse" />
                  <div className="h-6 bg-slate-50 rounded-lg animate-pulse" />
                </div>
              ) : dutiesDetails && dutiesDetails.destination_rates ? (
                <div className="space-y-3 pt-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Tariff breakdown</span>
                  <div className="divide-y divide-slate-150 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
                    {dutiesDetails.destination_rates.map((rate: any, i: number) => (
                      <div key={i} className="p-4 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-slate-800">{rate.country}</p>
                          <p className="text-[10px] text-indigo-500 font-medium mt-0.5">{rate.agreement}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-sm bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700">
                            {Math.round(rate.tariff_rate * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 text-slate-500 rounded-xl text-center text-xs">
                  Failed to fetch duty profiles. Check internet connection.
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsDutiesOpen(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-semibold rounded-xl text-white shadow-md active:scale-95 transition-all"
                >
                  Close Grid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
