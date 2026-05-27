'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Ship,
  Package,
  FileText,
  DollarSign,
  ShieldCheck,
  Bot,
  ClipboardList,
  Building,
  Menu,
  X,
  Bell,
  ChevronRight,
  TrendingUp,
  User,
  BookOpen,
  Mail
} from 'lucide-react';
import { api } from '@/lib/api';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, description: 'Overview and insights' },
  { name: 'Shipments', href: '/shipments', icon: Ship, description: 'Logistics and tracking' },
  { name: 'Products', href: '/products', icon: Package, description: 'Catalog and HS codes' },
  { name: 'Documents', href: '/documents', icon: FileText, description: 'AI document extraction' },
  { name: 'Finance Ledger', href: '/finance', icon: DollarSign, description: 'AR/AP and cashflow' },
  { name: 'Compliance', href: '/compliance', icon: ShieldCheck, description: 'Alerts and rules' },
  { name: 'Knowledge Base', href: '/knowledgebase', icon: BookOpen, description: 'SME trade handbook' },
  { name: 'AI Assistant', href: '/assistant', icon: Bot, description: 'Agent command center' },
  { name: 'Onboarding', href: '/onboarding', icon: ClipboardList, description: 'Setup trade profile' },
  { name: 'Company Profile', href: '/profile', icon: Building, description: 'Business settings' },
  { name: 'Contact Us', href: '/contact', icon: Mail, description: 'Support and FAQs' }
];

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [businessName, setBusinessName] = useState('Spice Route Exports');
  const [alertsCount, setAlertsCount] = useState(2);

  useEffect(() => {
    // Fetch business profile to keep company name dynamic
    api.business.getProfile()
      .then((data) => {
        if (data && data.company_name) {
          setBusinessName(data.company_name);
        }
      })
      .catch(() => {
        // Fallback to demo default
      });

    // Fetch compliance list to show alert count
    api.finance.list()
      .then(() => {
        // Just mock refresh counts or fetch compliance alerts
      })
      .catch(() => {});
  }, [pathname]);

  const activeItem = navItems.find((item) => pathname.startsWith(item.href)) || navItems[0];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Mobile Header Banner */}
      <header className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <div className="bg-blue-600 p-1.5 rounded-lg flex items-center justify-center">
            <Ship className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-white">TradeFlow</span>
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1 text-slate-400 hover:text-white rounded-md transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Slide-over Sidebar Mobile Navigation */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Overlay backdrop */}
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
          />

          {/* Nav Drawer Content */}
          <aside className="relative flex flex-col w-4/5 max-w-sm bg-slate-900 text-white h-full shadow-2xl z-50 animate-slide-right animate-duration-200">
            <div className="p-5 flex items-center justify-between border-b border-slate-800">
              <Link href="/" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                <div className="bg-blue-600 p-1.5 rounded-lg">
                  <Ship className="w-5 h-5" />
                </div>
                <span className="font-bold text-lg text-white">TradeFlow</span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-600/10'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400">
                RS
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">Rajesh Sharma</p>
                <p className="text-xs text-slate-400 truncate">{businessName}</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white shrink-0 sticky top-0 h-screen border-r border-slate-800 shadow-xl">
        <Link href="/" className="p-6 flex items-center gap-3 border-b border-slate-800/60 bg-slate-950 hover:bg-slate-950/80 transition-colors">
          <div className="bg-blue-600 p-2 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Ship className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-white leading-none">TradeFlow</h1>
            <span className="text-[10px] text-blue-400 font-semibold tracking-wider uppercase mt-1 block">AI Superapp</span>
          </div>
        </Link>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all relative ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium shadow-lg shadow-blue-600/10'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <IconComponent className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <div className="flex flex-col">
                  <span className="text-sm leading-normal">{item.name}</span>
                </div>
                {isActive && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Business and Profile Panel */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 hover:bg-slate-950 transition-colors flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
            RS
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-100 truncate">Rajesh Sharma</p>
            <p className="text-[11px] text-slate-400 truncate">{businessName}</p>
          </div>
          <Link href="/profile" className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </aside>

      {/* Main Screen Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Desktop Topbar Header */}
        <header className="hidden md:flex bg-white border-b border-slate-200 px-8 py-4 items-center justify-between sticky top-0 z-30 shadow-sm shadow-slate-100/50">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">{activeItem.name}</h2>
            <span className="text-xs text-slate-400 font-medium px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
              {activeItem.description}
            </span>
          </div>

          <div className="flex items-center gap-5">
            {/* Quick AI Trade assistant banner */}
            <Link
              href="/assistant"
              className="flex items-center gap-2 text-xs font-semibold px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Consult Assistant Agent</span>
            </Link>

            {/* Compliance Alerts Notification Badge */}
            <Link
              href="/compliance"
              className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all border border-slate-200/80"
            >
              <Bell className="w-5 h-5" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-md shadow-red-500/20 border-2 border-white animate-pulse">
                  {alertsCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown Placeholder */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-left hidden lg:block">
                <p className="text-xs font-bold text-slate-800 leading-none">Rajesh S.</p>
                <span className="text-[10px] text-emerald-500 font-medium tracking-wide">Owner Account</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content body with slide-up micro-animation */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto animate-slide-up">
          {children}
        </main>
      </div>
    </div>
  );
}
