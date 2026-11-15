import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import RoleBadge from '@/Components/RoleBadge';
import { formatDisplayDate, formatDisplayDateTime } from '@/utils/dateFormatter';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ShieldCheck,
    Building2,
    Users,
    FileCheck2,
    ArrowRight,
    TrendingUp,
    Compass,
    Scale,
    AlertCircle,
    CheckCircle2,
    Clock,
    Search,
    MapPin,
    Layers,
    MessageSquare,
    Sparkles,
    ShieldAlert,
    CreditCard,
    GitCompare,
    Receipt,
    Calendar,
    Unlock,
    UploadCloud,
    FileText,
    Check,
} from 'lucide-react';

export default function Dashboard({
    role = 'seeker',
    adminMetrics,
    trendData = [],
    trendRange = 'week',
    marketDemand,
    activityFeed = { today: [], yesterday: [], this_week: [] },
    ownerMetrics,
    myProperties = [],
    pendingViewings = [],
    recentPayments = [],
    activeContract,
    seekerMetrics,
    nextDuePayment,
    myViewings = [],
    myInquiries = [],
    lawyerProfile,
    lawyerMetrics,
    recentInquiries = [],
    featuredProperties = [],
    verifiedLawyers = [],
}) {
    const { auth } = usePage().props;
    const user = auth.user;

    const [activeFeedTab, setActiveFeedTab] = useState('today');
    const [selectedTrendRange, setSelectedTrendRange] = useState(trendRange);

    const isAdmin = user?.role === 'admin';
    const isOwner = user?.role === 'owner' || user?.is_verified_owner;
    const isLawyer = user?.role === 'lawyer';
    const isSeeker = !isAdmin && !isOwner && !isLawyer;

    // Helper for trend bar max height calculation
    const maxTrendVal = Math.max(
        ...trendData.map((d) => Math.max(d.rent || 0, d.sale || 0, d.searches || 0)),
        10
    );

    return (
        <AuthenticatedLayout header="Overview Dashboard">
            <Head title="Dashboard - PropDirect" />

            <div className="space-y-8">
                {/* ADMIN KRAVIO DASHBOARD */}
                {isAdmin && adminMetrics && (
                    <div className="space-y-8">
                        {/* 1. Top 3 KPI Cards with SVG Sparklines */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {/* Card 1: Total Properties */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs transition hover:shadow-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                                        Total Properties Listed
                                    </span>
                                    <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                        <Building2 className="h-4 w-4" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-baseline justify-between">
                                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                                        {adminMetrics.totalProperties}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                        <TrendingUp className="h-3.5 w-3.5" />
                                        +18.4%
                                    </span>
                                </div>
                                {/* SVG Sparkline */}
                                <div className="mt-3 h-9 w-full">
                                    <svg className="h-full w-full overflow-visible" viewBox="0 0 120 30">
                                        <path
                                            d="M0,25 Q30,5 60,18 T120,8"
                                            fill="none"
                                            stroke="#10B981"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M0,25 Q30,5 60,18 T120,8 L120,30 L0,30 Z"
                                            fill="rgba(16, 185, 129, 0.12)"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* Card 2: Verified Stakeholders */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs transition hover:shadow-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                                        Verified Stakeholders
                                    </span>
                                    <div className="h-8 w-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                        <Users className="h-4 w-4" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-baseline justify-between">
                                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                                        {adminMetrics.verifiedUsersTotal}
                                    </span>
                                    <span className="text-[11px] text-slate-400 font-medium">
                                        {adminMetrics.verifiedOwnersCount} Owners • {adminMetrics.approvedLawyersCount} Lawyers
                                    </span>
                                </div>
                                {/* SVG Sparkline */}
                                <div className="mt-3 h-9 w-full">
                                    <svg className="h-full w-full overflow-visible" viewBox="0 0 120 30">
                                        <path
                                            d="M0,22 Q25,28 50,12 T120,4"
                                            fill="none"
                                            stroke="#6366F1"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M0,22 Q25,28 50,12 T120,4 L120,30 L0,30 Z"
                                            fill="rgba(99, 102, 241, 0.12)"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* Card 3: Pending KYC Approvals */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs transition hover:shadow-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                                        Pending KYC Approvals
                                    </span>
                                    <div className="h-8 w-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                        <ShieldAlert className="h-4 w-4" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-baseline justify-between">
                                    <span className="text-3xl font-black text-amber-600 dark:text-amber-400">
                                        {adminMetrics.totalPendingKYC}
                                    </span>
                                    <Link
                                        href={route('admin.verifications.index')}
                                        className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                                    >
                                        Inspect Queue <ArrowRight className="h-3 w-3" />
                                    </Link>
                                </div>
                                {/* SVG Sparkline */}
                                <div className="mt-3 h-9 w-full">
                                    <svg className="h-full w-full overflow-visible" viewBox="0 0 120 30">
                                        <path
                                            d="M0,15 Q40,30 80,10 T120,18"
                                            fill="none"
                                            stroke="#F59E0B"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M0,15 Q40,30 80,10 T120,18 L120,30 L0,30 Z"
                                            fill="rgba(245, 158, 11, 0.12)"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* 2. Middle Row: Interactive Trend Bar Chart & Right Live Feed */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Trend Bar Chart (2 Cols) */}
                            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-zinc-800 pb-4">
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                                Market Volume Trends & Demands
                                            </h3>
                                            <p className="text-xs text-slate-500 dark:text-zinc-400">
                                                Daily comparison of rent, sale, and seeker inquiry activity
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block" /> Rent
                                            </span>
                                            <span className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                                                <span className="h-2.5 w-2.5 rounded-full bg-blue-500 inline-block" /> Sale
                                            </span>
                                            <span className="flex items-center gap-1 text-[11px] text-purple-600 dark:text-purple-400 font-semibold">
                                                <span className="h-2.5 w-2.5 rounded-full bg-purple-500 inline-block" /> Inquiries
                                            </span>
                                        </div>
                                    </div>

                                    {/* SVG / Pure Tailwind Bar Chart */}
                                    <div className="mt-6 h-56 flex items-end justify-between gap-2 pt-6 pb-2">
                                        {trendData.map((item, idx) => {
                                            const rentHeight = Math.max(8, (item.rent / maxTrendVal) * 160);
                                            const saleHeight = Math.max(8, (item.sale / maxTrendVal) * 160);
                                            const searchHeight = Math.max(8, (item.searches / maxTrendVal) * 160);

                                            return (
                                                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                                                    <div className="w-full flex items-end justify-center gap-1 h-44">
                                                        {/* Rent Bar */}
                                                        <div
                                                            style={{ height: `${rentHeight}px` }}
                                                            className="w-2.5 rounded-t-md bg-emerald-500/80 group-hover:bg-emerald-500 transition-all duration-300"
                                                            title={`Rent: ${item.rent}`}
                                                        />
                                                        {/* Sale Bar */}
                                                        <div
                                                            style={{ height: `${saleHeight}px` }}
                                                            className="w-2.5 rounded-t-md bg-blue-500/80 group-hover:bg-blue-500 transition-all duration-300"
                                                            title={`Sale: ${item.sale}`}
                                                        />
                                                        {/* Searches Bar */}
                                                        <div
                                                            style={{ height: `${searchHeight}px` }}
                                                            className="w-2.5 rounded-t-md bg-purple-500/80 group-hover:bg-purple-500 transition-all duration-300"
                                                            title={`Searches: ${item.searches}`}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] text-slate-400 dark:text-zinc-500 truncate max-w-full">
                                                        {item.date}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                                    <span>Total Logged Search Inquiries: <strong>{adminMetrics.totalSearches}</strong></span>
                                    <Link href={route('properties.index')} className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                                        Explore Marketplace →
                                    </Link>
                                </div>
                            </div>

                            {/* Right Live Updates Feed (1 Col) */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                            Latest Platform Updates
                                        </h3>
                                        {/* Tabs */}
                                        <div className="flex rounded-lg bg-slate-100 dark:bg-zinc-800 p-0.5 text-[11px] font-semibold">
                                            {['today', 'yesterday', 'this_week'].map((tab) => (
                                                <button
                                                    key={tab}
                                                    type="button"
                                                    onClick={() => setActiveFeedTab(tab)}
                                                    className={`px-2 py-1 rounded-md capitalize transition ${
                                                        activeFeedTab === tab
                                                            ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                                                            : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700'
                                                    }`}
                                                >
                                                    {tab.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Feed Items List */}
                                    <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
                                        {activityFeed[activeFeedTab]?.length > 0 ? (
                                            activityFeed[activeFeedTab].map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-start gap-3 p-2 rounded-xl border border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40 text-xs"
                                                >
                                                    <div className="p-1.5 rounded-lg bg-white dark:bg-zinc-700 shadow-xs shrink-0 mt-0.5">
                                                        {item.type === 'kyc_owner' && <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />}
                                                        {item.type === 'kyc_lawyer' && <Scale className="h-3.5 w-3.5 text-amber-500" />}
                                                        {item.type === 'property' && <Building2 className="h-3.5 w-3.5 text-emerald-500" />}
                                                        {item.type === 'feedback' && <MessageSquare className="h-3.5 w-3.5 text-rose-500" />}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-slate-800 dark:text-zinc-200 truncate">
                                                            {item.title}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                                            {item.subtitle}
                                                        </div>
                                                    </div>
                                                    <span className="text-[10px] text-slate-400 dark:text-zinc-500 shrink-0">
                                                        {item.time}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="py-12 text-center text-xs text-slate-400 dark:text-zinc-500">
                                                No events logged for {activeFeedTab.replace('_', ' ')}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 mt-4 flex items-center justify-between text-xs">
                                    <Link href={route('admin.verifications.index')} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                                        Owner Queue
                                    </Link>
                                    <Link href={route('admin.lawyers.index')} className="text-amber-600 dark:text-amber-400 font-bold hover:underline">
                                        Lawyer Queue
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* 3. Bottom Row: Market Demand Insights (Townships, Dimensions, Floors) */}
                        {marketDemand && (
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs">
                                <div className="border-b border-slate-100 dark:border-zinc-800 pb-3">
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4 text-purple-600" />
                                        Market Demand Intelligence (From Real Seeker Search Logs)
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                                        Aggregated data on which Yangon townships and unit dimensions tenants are seeking most
                                    </p>
                                </div>

                                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Top Townships */}
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 text-emerald-500" /> Top Searched Townships
                                        </h4>
                                        <div className="space-y-2">
                                            {marketDemand.topTownships?.map((ts, idx) => (
                                                <div key={idx} className="space-y-1">
                                                    <div className="flex justify-between text-xs text-slate-700 dark:text-zinc-300">
                                                        <span className="font-medium">{ts.township}</span>
                                                        <span className="font-bold">{ts.count} searches</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-emerald-500 rounded-full"
                                                            style={{ width: `${Math.min(100, ts.count * 12)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Top Dimensions */}
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                                            <Layers className="h-3.5 w-3.5 text-blue-500" /> Requested Dimensions
                                        </h4>
                                        <div className="space-y-2">
                                            {marketDemand.topDimensions?.map((dim, idx) => (
                                                <div key={idx} className="space-y-1">
                                                    <div className="flex justify-between text-xs text-slate-700 dark:text-zinc-300">
                                                        <span className="font-medium">{dim.dimension_preset}</span>
                                                        <span className="font-bold">{dim.count} queries</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-blue-500 rounded-full"
                                                            style={{ width: `${Math.min(100, dim.count * 15)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Top Floor Levels */}
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                                            <Building2 className="h-3.5 w-3.5 text-purple-500" /> Floor Level Preferences
                                        </h4>
                                        <div className="space-y-2">
                                            {marketDemand.topFloors?.map((fl, idx) => (
                                                <div key={idx} className="space-y-1">
                                                    <div className="flex justify-between text-xs text-slate-700 dark:text-zinc-300">
                                                        <span className="font-medium capitalize">{fl.floor_level}</span>
                                                        <span className="font-bold">{fl.count} hits</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-purple-500 rounded-full"
                                                            style={{ width: `${Math.min(100, fl.count * 15)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* OWNER PORTFOLIO DASHBOARD VIEW */}
                {isOwner && ownerMetrics && (
                    <div className="space-y-8">
                        {/* Welcome Banner */}
                        <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/60 px-3 py-1 text-xs font-bold text-emerald-100 border border-emerald-400/30">
                                        <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                                        Verified Property Owner Hub
                                    </div>
                                    <h2 className="text-xl sm:text-2xl font-black mt-2">
                                        Welcome, {user.name}
                                    </h2>
                                    <p className="text-xs text-emerald-100 mt-1 max-w-xl">
                                        Manage your Yangon rental portfolio, review tenant viewing appointments, inspect digital lease negotiations, and track monthly KBZPay/WavePay rent collections.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <Link
                                        href={route('owner.properties.create')}
                                        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-md hover:bg-emerald-50 transition"
                                    >
                                        <Building2 className="h-4 w-4" />
                                        + Post New Unit
                                    </Link>
                                    <Link
                                        href={route('owner.rent-payments.index')}
                                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-950 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-900 transition border border-emerald-700/50"
                                    >
                                        <Receipt className="h-4 w-4" />
                                        Rent Ledger & Scanner
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Owner KPI Metric Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Listed Units</span>
                                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                                    {ownerMetrics.total || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                                    {ownerMetrics.available || 0} Available • {ownerMetrics.rented || 0} Rented
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Collected This Month</span>
                                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                    {Number(ownerMetrics.collected_this_month || 0).toLocaleString()} Ks
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                                    Verified receipts issued
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Pending Viewings</span>
                                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                                    {ownerMetrics.pending_viewings_count || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                                    Awaiting appointment response
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Active Leases</span>
                                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                                    {ownerMetrics.active_contracts_count || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                                    {ownerMetrics.expiring_contracts_count || 0} Expiring (&lt;30d)
                                </div>
                            </div>
                        </div>

                        {/* Owner Quick Action Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link
                                href={route('owner.properties.create')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Building2 className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Post New Property</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">List a unit in Sanchaung, Hlaing or Yangon townships.</p>
                            </Link>

                            <Link
                                href={route('owner.viewings.index')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-amber-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Calendar className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Review Viewing Requests</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Accept, reschedule, or chat directly with seekers.</p>
                            </Link>

                            <Link
                                href="/contracts/1"
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-purple-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <GitCompare className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Visual Contract Diff-Tracker</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Audit version negotiation diffs for CNT-2026-001.</p>
                            </Link>

                            <Link
                                href={route('owner.rent-payments.index')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Receipt className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Rent Hub & Scanner</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Approve KBZPay slips & run Telegram reminder scanner.</p>
                            </Link>
                        </div>

                        {/* Owner Overview Tables: Pending Viewings & Recent Payments */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Pending Viewing Inquiries */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-emerald-600" />
                                        <span>Incoming Viewing Inquiries</span>
                                    </h3>
                                    <Link href={route('owner.viewings.index')} className="text-xs font-bold text-emerald-600 hover:underline">
                                        View all →
                                    </Link>
                                </div>

                                <div className="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
                                    {pendingViewings.length > 0 ? (
                                        pendingViewings.map((v) => (
                                            <div key={v.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                                <div className="min-w-0">
                                                    <div className="font-bold text-slate-900 dark:text-white truncate">
                                                        {v.seeker?.name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                                        {v.property?.title} • {formatDisplayDate(v.preferred_date)} ({v.preferred_time})
                                                    </div>
                                                </div>
                                                <Link
                                                    href={route('owner.viewings.index')}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] shrink-0"
                                                >
                                                    Manage
                                                </Link>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-8 text-center text-xs text-slate-400">
                                            No pending viewing requests right now.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Rent Payments */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                        <Receipt className="h-4 w-4 text-blue-600" />
                                        <span>Recent Rent Ledger Activity</span>
                                    </h3>
                                    <Link href={route('owner.rent-payments.index')} className="text-xs font-bold text-blue-600 hover:underline">
                                        Full Ledger →
                                    </Link>
                                </div>

                                <div className="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
                                    {recentPayments.length > 0 ? (
                                        recentPayments.map((p) => (
                                            <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                                <div className="min-w-0">
                                                    <div className="font-bold text-slate-900 dark:text-white truncate">
                                                        Month {p.billing_month} • {Number(p.amount).toLocaleString()} Ks
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                                        {p.contract?.property?.title} ({p.contract?.tenant?.name})
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                                                    p.status === 'paid'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : p.status === 'under_review'
                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                        : p.status === 'overdue'
                                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                }`}>
                                                    {p.status}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-8 text-center text-xs text-slate-400">
                                            No rent payment activity recorded yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* SEEKER / TENANT DASHBOARD VIEW */}
                {isSeeker && (
                    <div className="space-y-8">
                        {/* Active Lease Hero Card */}
                        {activeContract ? (
                            <div className="rounded-3xl border border-emerald-300 dark:border-emerald-800 bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div className="space-y-2">
                                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-bold text-emerald-100 border border-emerald-400/40">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                                            <span>Active Lease Agreement • {activeContract.contract_code}</span>
                                        </div>
                                        <h2 className="text-2xl sm:text-3xl font-black">
                                            {activeContract.property?.title}
                                        </h2>
                                        <p className="text-xs text-emerald-100 max-w-xl">
                                            Landlord: <strong>{activeContract.owner?.name}</strong> • Monthly Rent: <strong>{Number(activeContract.monthly_rent).toLocaleString()} MMK</strong> (Due Day: {activeContract.rent_due_day}th)
                                        </p>
                                        <div className="text-xs text-emerald-200 font-mono pt-1">
                                            Lease Term: {formatDisplayDate(activeContract.start_date)} ~ {formatDisplayDate(activeContract.end_date)}
                                            {seekerMetrics?.days_to_expiry !== null && (
                                                <span className="ml-2 font-bold text-amber-300">
                                                    ({seekerMetrics.days_to_expiry} days remaining)
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap lg:flex-col items-start gap-2.5 shrink-0">
                                        <Link
                                            href={route('my-rent.index')}
                                            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-md hover:bg-emerald-50 transition"
                                        >
                                            <UploadCloud className="h-4 w-4" />
                                            Submit KBZPay/WavePay Proof
                                        </Link>
                                        <Link
                                            href={`/contracts/${activeContract.id}`}
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-950 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-900 transition border border-emerald-600/40"
                                        >
                                            <GitCompare className="h-4 w-4" />
                                            Open Contract Diff-Tracker
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-gradient-to-r from-emerald-600 to-teal-700 p-6 sm:p-8 text-white shadow-lg">
                                <h2 className="text-2xl font-black">Welcome, {user.name}</h2>
                                <p className="text-xs text-emerald-100 mt-1 max-w-xl">
                                    Explore verified Yangon apartments, schedule viewing visits, negotiate terms with landlords, and execute secure digital rental agreements.
                                </p>
                                <div className="mt-4 flex gap-3">
                                    <Link
                                        href={route('properties.index')}
                                        className="px-4 py-2 rounded-xl bg-white text-emerald-800 text-xs font-bold shadow-xs hover:bg-emerald-50 transition"
                                    >
                                        Browse Available Units
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Seeker Quick Action Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link
                                href="/contracts/1"
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <GitCompare className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Contract Diff-Tracker</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Inspect visual red/green clause deltas across 3 versions.</p>
                            </Link>

                            <Link
                                href={route('my-rent.index')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Receipt className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Upload Payment Proof</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Pay via KBZPay QR, WavePay or AYA Pay with digital receipt.</p>
                            </Link>

                            <Link
                                href={route('my-viewings.index')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-amber-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Calendar className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">My Viewing Appointments</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Direct P2P messaging & unlocked landlord contact numbers.</p>
                            </Link>

                            <Link
                                href={route('my-legal-inquiries.index')}
                                className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-purple-500 transition shadow-xs group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center group-hover:scale-110 transition">
                                    <Scale className="h-5 w-5" />
                                </div>
                                <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">Legal Consultation Desk</h4>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Hire verified Bar Council advocates for title check.</p>
                            </Link>
                        </div>

                        {/* Seeker Tables: Upcoming Rent & Scheduled Viewings */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Monthly Rent Payments Schedule */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                        <Receipt className="h-4 w-4 text-emerald-600" />
                                        <span>Monthly Rent Schedule</span>
                                    </h3>
                                    <Link href={route('my-rent.index')} className="text-xs font-bold text-emerald-600 hover:underline">
                                        Open My Rent →
                                    </Link>
                                </div>

                                <div className="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
                                    {recentPayments.length > 0 ? (
                                        recentPayments.map((p) => (
                                            <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-white">
                                                        Month {p.billing_month} • {Number(p.amount).toLocaleString()} Ks
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                                                        Due: {formatDisplayDate(p.due_date)} {p.payment_method && `• Via ${p.payment_method.toUpperCase()}`}
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    p.status === 'paid'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : p.status === 'under_review'
                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                        : p.status === 'overdue'
                                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                }`}>
                                                    {p.status}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-8 text-center text-xs text-slate-400">
                                            No rent bills generated yet.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Scheduled Viewings */}
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-blue-600" />
                                        <span>My Scheduled Viewings</span>
                                    </h3>
                                    <Link href={route('my-viewings.index')} className="text-xs font-bold text-blue-600 hover:underline">
                                        All Appointments →
                                    </Link>
                                </div>

                                <div className="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
                                    {myViewings.length > 0 ? (
                                        myViewings.map((v) => (
                                            <div key={v.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                                <div className="min-w-0">
                                                    <div className="font-bold text-slate-900 dark:text-white truncate">
                                                        {v.property?.title}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                                        {formatDisplayDate(v.rescheduled_date || v.preferred_date)} ({v.rescheduled_time || v.preferred_time}) • Landlord: {v.owner?.name}
                                                    </div>
                                                </div>
                                                <Link
                                                    href={route('viewing.show', v.id)}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] shrink-0"
                                                >
                                                    Chat
                                                </Link>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-8 text-center text-xs text-slate-400">
                                            No viewing appointments scheduled.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* LAWYER LEGAL DESK DASHBOARD VIEW */}
                {isLawyer && (
                    <div className="space-y-8">
                        {/* Welcome Banner */}
                        <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-gradient-to-r from-indigo-700 via-slate-800 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-900/80 px-3 py-1 text-xs font-bold text-indigo-200 border border-indigo-400/30">
                                        <Scale className="h-3.5 w-3.5 text-amber-400" />
                                        Bar Council Verified Advocate Desk
                                    </div>
                                    <h2 className="text-xl sm:text-2xl font-black mt-2">
                                        Welcome, {user.name}
                                    </h2>
                                    <p className="text-xs text-indigo-100 mt-1 max-w-xl">
                                        Review client legal inquiries, verify 60-year land grant records & BCC permits, quote legal fees, and provide certified legal oversight on tenancy contracts.
                                    </p>
                                </div>

                                <Link
                                    href={route('lawyer.inquiries.index')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition shrink-0"
                                >
                                    <Scale className="h-4 w-4" />
                                    Open Lawyer Workspace
                                </Link>
                            </div>
                        </div>

                        {/* Lawyer KPI Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Pending Inquiries</span>
                                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                                    {lawyerMetrics?.pending_inquiries || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">Awaiting your fee quote</div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Active Cases</span>
                                <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
                                    {lawyerMetrics?.active_cases || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">In progress consultation</div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Completed Cases</span>
                                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                    {lawyerMetrics?.completed_cases || 0}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">Signed & notarized</div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Standard Fee Profile</span>
                                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                                    {Number(lawyerMetrics?.standard_fee || 0).toLocaleString()} Ks
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 font-mono">
                                    Lic: {lawyerProfile?.license_number || 'ADV-10492/2012'}
                                </div>
                            </div>
                        </div>

                        {/* Recent Inquiries Table */}
                        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                    <Scale className="h-4 w-4 text-amber-500" />
                                    <span>Client Case Inquiries</span>
                                </h3>
                                <Link href={route('lawyer.inquiries.index')} className="text-xs font-bold text-amber-600 hover:underline">
                                    Manage Inquiries Workspace →
                                </Link>
                            </div>

                            <div className="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
                                {recentInquiries.length > 0 ? (
                                    recentInquiries.map((inq) => (
                                        <div key={inq.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                                            <div className="min-w-0">
                                                <div className="font-bold text-slate-900 dark:text-white truncate">
                                                    Client: {inq.client?.name} • Service: {inq.service_type?.replace(/_/g, ' ').toUpperCase()}
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                                                    Property: {inq.property?.title || 'General Property Inquiry'} • Preferred Date: {formatDisplayDate(inq.preferred_date)}
                                                </div>
                                                {inq.quoted_fee && (
                                                    <div className="text-[11px] font-mono text-emerald-600 font-bold mt-0.5">
                                                        Fee: {Number(inq.quoted_fee).toLocaleString()} Ks
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    inq.status === 'completed'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : inq.status === 'accepted'
                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                        : inq.status === 'pending'
                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                }`}>
                                                    {inq.status}
                                                </span>
                                                <Link
                                                    href={route('lawyer.inquiries.index')}
                                                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 text-slate-800 dark:text-zinc-200 font-bold text-[11px]"
                                                >
                                                    Open
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-8 text-center text-xs text-slate-400">
                                        No client inquiries received yet.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
