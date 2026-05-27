'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Ship,
  Plus,
  Search,
  Filter,
  KanbanSquare,
  List,
  ArrowRight,
  Calendar,
  DollarSign,
  User,
  PlusCircle,
  X,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { api } from '@/lib/api';

const KANBAN_COLUMNS = [
  { id: 'draft', title: 'Draft' },
  { id: 'booked', title: 'Booked' },
  { id: 'in_transit', title: 'In Transit' },
  { id: 'customs', title: 'Customs' },
  { id: 'delivered', title: 'Delivered' }
];

export default function Shipments() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form State
  const [referenceNo, setReferenceNo] = useState('');
  const [type, setType] = useState<'export' | 'import'>('export');
  const [productId, setProductId] = useState('');
  const [counterpartyId, setCounterpartyId] = useState('1'); // Match seed buyer
  const [incoterm, setIncoterm] = useState('FOB');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [originCountry, setOriginCountry] = useState('India');
  const [destinationCountry, setDestinationCountry] = useState('United Arab Emirates');
  const [freightCost, setFreightCost] = useState('1200');
  const [insuranceCost, setInsuranceCost] = useState('150');

  const loadData = async () => {
    try {
      setLoading(true);
      const [shipmentList, productList] = await Promise.all([
        api.shipments.list(),
        api.products.list()
      ]);
      setShipments(shipmentList);
      setProducts(productList);

      if (productList.length > 0) {
        setProductId(productList[0].id.toString());
      }
    } catch (err) {
      console.error('Failed to load shipments data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // HTML5 Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: number) => {
    e.dataTransfer.setData('text/plain', id.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const shipmentId = parseInt(e.dataTransfer.getData('text/plain'));
    if (isNaN(shipmentId)) return;

    // Optimistic Update
    const updated = shipments.map((s) => {
      if (s.id === shipmentId) {
        return { ...s, status: targetStatus };
      }
      return s;
    });
    setShipments(updated);

    try {
      await api.shipments.updateStatus(shipmentId, targetStatus);
    } catch (err) {
      console.error('Failed to update status:', err);
      // Revert on error
      loadData();
    }
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceNo || !productId || !quantity || !unitPrice) {
      alert('Please fill in reference, product, quantity and price.');
      return;
    }

    try {
      const q = parseFloat(quantity);
      const p = parseFloat(unitPrice);
      const totalVal = q * p;

      const payload = {
        reference_no: referenceNo,
        type,
        product_id: parseInt(productId),
        counterparty_id: parseInt(counterpartyId),
        incoterm,
        origin_country: originCountry,
        destination_country: destinationCountry,
        status: 'draft', // New shipments start as draft
        quantity: q,
        unit_price: p,
        total_value: totalVal,
        currency: 'USD',
        freight_cost: parseFloat(freightCost) || 0,
        insurance_cost: parseFloat(insuranceCost) || 0,
        departure_date: new Date().toISOString().split('T')[0],
        eta: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Default 14 days
      };

      await api.shipments.create(payload);
      setIsAddOpen(false);

      // Reset
      setReferenceNo('');
      setQuantity('');
      setUnitPrice('');

      loadData();
    } catch (err) {
      console.error('Failed to create shipment:', err);
    }
  };

  // Filtering
  const filteredShipments = shipments.filter((s) => {
    const matchesSearch = s.reference_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.origin_country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.destination_country.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header filter options bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reference, country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none bg-white shadow-sm"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 text-xs rounded-xl bg-white focus:outline-none font-semibold text-slate-600"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="booked">Booked</option>
              <option value="in_transit">In Transit</option>
              <option value="customs">Customs</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* List vs Kanban Toggles */}
          <div className="border border-slate-200 rounded-xl overflow-hidden flex bg-white p-0.5 shrink-0">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'kanban' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <KanbanSquare className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex-1 md:flex-initial px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Book Shipment</span>
          </button>
        </div>
      </div>

      {/* Main viewport based on ViewMode selection */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-44 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : viewMode === 'list' ? (
        /* List View rendering */
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-xs font-bold text-slate-400 bg-slate-50/40 uppercase tracking-wider">
                  <th className="px-6 py-4">Reference No</th>
                  <th className="px-6 py-4">Trade Type</th>
                  <th className="px-6 py-4">Shipment Route</th>
                  <th className="px-6 py-4">Total Value</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredShipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/30 transition-colors text-sm group">
                    <td className="px-6 py-4.5">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors leading-none"
                      >
                        {s.reference_no}
                      </Link>
                      <span className="text-[10px] font-bold text-slate-400 mt-1 block uppercase">
                        INCOTERM: {s.incoterm}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          s.type === 'export'
                            ? 'bg-blue-50 border border-blue-100 text-blue-700'
                            : 'bg-indigo-50 border border-indigo-100 text-indigo-700'
                        }`}
                      >
                        {s.type}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <span>{s.origin_country}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        <span>{s.destination_country}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 font-bold text-slate-700">
                      ${s.total_value.toLocaleString()}
                    </td>
                    <td className="px-6 py-4.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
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
                    <td className="px-6 py-4.5 text-right">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="px-2.5 py-1.5 bg-slate-150 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Audit Log</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* HTML5 Drag & Drop Kanban board view */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 h-[calc(100vh-250px)] min-h-[500px]">
          {KANBAN_COLUMNS.map((col) => {
            const columnShipments = filteredShipments.filter((s) => s.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                className="bg-slate-100/50 border border-slate-200/80 rounded-2xl flex flex-col p-4 space-y-3 overflow-y-auto max-h-full"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-sm leading-none capitalize">{col.title}</h4>
                  <span className="text-xs bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded-md font-bold">
                    {columnShipments.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3">
                  {columnShipments.map((s) => (
                    <div
                      key={s.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, s.id)}
                      className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-slate-350 cursor-grab active:cursor-grabbing transition-all space-y-3 group"
                    >
                      <div className="flex justify-between items-start">
                        <Link
                          href={`/shipments/${s.id}`}
                          className="font-bold text-slate-800 group-hover:text-blue-600 text-sm block"
                        >
                          {s.reference_no}
                        </Link>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">{s.incoterm}</span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                        <span>{s.origin_country}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <span>{s.destination_country}</span>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700">${s.total_value.toLocaleString()}</span>
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            s.type === 'export' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'
                          }`}
                        >
                          {s.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Book Shipment Drawer Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsAddOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />

          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl relative w-full max-w-xl z-10 overflow-hidden animate-slide-up">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="bg-blue-50 p-1.5 rounded-lg text-blue-600">
                  <Ship className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-800">Book New Trade Shipment</h3>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateShipment} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reference No</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SRE-2024-009"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shipment Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setType('export')}
                      className={`flex-1 py-2.5 text-xs font-semibold rounded-xl border ${
                        type === 'export' ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Export
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('import')}
                      className={`flex-1 py-2.5 text-xs font-semibold rounded-xl border ${
                        type === 'import' ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Import
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Traded Product</label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Trading Partner</label>
                  <select
                    value={counterpartyId}
                    onChange={(e) => setCounterpartyId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
                  >
                    <option value="1">ACME Trading LLC (UAE Buyer)</option>
                    <option value="2">Gewürz Import GmbH (Germany Buyer)</option>
                    <option value="3">Lanka Spice Gardens (Sri Lanka Supplier)</option>
                  </select>
                </div>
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
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Destination Country</label>
                  <input
                    type="text"
                    value={destinationCountry}
                    onChange={(e) => setDestinationCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Incoterms</label>
                  <select
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
                  >
                    <option value="FOB">FOB</option>
                    <option value="CIF">CIF</option>
                    <option value="EXW">EXW</option>
                    <option value="DDP">DDP</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5000"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 3.50"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Est Freight Cost (USD)</label>
                  <input
                    type="number"
                    value={freightCost}
                    onChange={(e) => setFreightCost(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Est Insurance Cost (USD)</label>
                  <input
                    type="number"
                    value={insuranceCost}
                    onChange={(e) => setInsuranceCost(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md active:scale-95 transition-all"
                >
                  Book Cargo Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
