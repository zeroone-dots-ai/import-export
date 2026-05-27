'use client';

import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  HelpCircle,
  HelpCircle as QuestionIcon,
  RefreshCw,
  Clock,
  MessageSquare,
  Building,
  ArrowRight
} from 'lucide-react';

const SYSTEM_FAQS = [
  {
    q: 'How is my business and cargo data secured?',
    a: 'All data is stored in your private local SQLite database (`tradeflow.db`) for development or in an isolated PostgreSQL instance for production containers. We do not store or transmit your trade logs, invoices, or customer registries externally.'
  },
  {
    q: 'Can I connect my own Anthropic, OpenAI, or Google API keys?',
    a: 'Absolutely! Navigate to the Company Profile page. In the right-hand panel, you can toggle between Mock Mode (completely free testing) and real-time custom API overrides. Saving your keys will encrypt them directly into your database.'
  },
  {
    q: 'How do I reset the local database and reload the demo data?',
    a: 'To reset the database, simply stop the servers, delete the `backend/tradeflow.db` SQLite file, and re-run `python seed.py` inside the `/backend` folder. This will automatically re-create the tables and load fresh demo spice shipments.'
  },
  {
    q: 'Does TradeFlow support import shipments as well as export shipments?',
    a: 'Yes, the data models and agent structures support dual trading flows. Our seed data includes an import shipment (`SRE-2024-007`) bringing Cardamom from Lanka Spice Gardens in Sri Lanka to Chennai port customs in India.'
  }
];

export default function Contact() {
  // Form State
  const [name, setName] = useState('Rajesh Sharma');
  const [email, setEmail] = useState('rajesh@spiceroute.com');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  
  // Submit States
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      alert('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setSubject('');
      setMessage('');
    }, 1200);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Intro Header banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-indigo-600 to-slate-950 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs tracking-wider uppercase">
            <Mail className="w-4 h-4 text-blue-400" />
            <span>Support Center</span>
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Contact & App Support</h1>
            <p className="text-slate-300 text-sm max-w-2xl font-light">
              Connect with TradeFlow technical engineers, check system FAQs, and submit custom integration queries.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Left 2 Columns contact cards & form, Right 1 Column System FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Contact cards and feedback forms */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Contact Details Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Card 1: Email */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 group hover:border-slate-350 hover:shadow transition-all">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Support Email</h4>
                <p className="text-sm font-semibold text-blue-600 truncate">support@tradeflow.in</p>
              </div>
            </div>

            {/* Card 2: Phone */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 group hover:border-slate-350 hover:shadow transition-all">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Support Hotline</h4>
                <p className="text-sm font-semibold text-slate-700">+91 11 4050 6070</p>
              </div>
            </div>

            {/* Card 3: Address */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 group hover:border-slate-350 hover:shadow transition-all">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Headquarters</h4>
                <p className="text-xs text-slate-500 font-light truncate">DLF CyberCity, Gurugram</p>
              </div>
            </div>

          </div>

          {/* Contact Support Form */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm leading-none">Submit Support Ticket</h3>
              <span className="text-xs text-slate-400 mt-1 block">Get manual support on trade logs discrepancies</span>
            </div>

            {success ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex gap-3 animate-fade-in">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-sm">Query Submitted Successfully!</p>
                  <p className="font-light mt-0.5">Thank you Rajesh. Your ticket **Support ID: TF-7890** has been opened.</p>
                  <p className="font-light italic text-[11px] mt-1 text-emerald-600">Our engineering representatives will contact you back at rajesh@spiceroute.com in under 2 hours.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-500">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="uppercase tracking-wider">Business Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Question about CEPA tariff filings..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase tracking-wider">Message Description</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details about your query or database issues..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-normal text-slate-700 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 active:scale-95 transition-all"
                  >
                    {submitting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>{submitting ? 'Submitting...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right 1 Column: General App FAQs Accordion */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm leading-none font-bold">App FAQs</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 block">Help Center</span>
              </div>
            </div>

            <div className="space-y-4">
              {SYSTEM_FAQS.map((faq, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <h4 className="font-bold text-slate-800 flex items-start gap-1">
                    <QuestionIcon className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <span>{faq.q}</span>
                  </h4>
                  <p className="text-slate-500 font-light leading-relaxed pl-5">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
