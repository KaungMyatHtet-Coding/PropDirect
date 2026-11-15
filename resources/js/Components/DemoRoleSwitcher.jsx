import React, { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import {
    Zap,
    Shield,
    Building2,
    Key,
    Scale,
    GitCompare,
    Receipt,
    TrendingUp,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    UserCheck,
    Globe,
    Check,
} from 'lucide-react';

export default function DemoRoleSwitcher() {
    const { auth } = usePage().props;
    const currentUser = auth?.user;
    const [isOpen, setIsOpen] = useState(false);
    const [loadingRole, setLoadingRole] = useState(null);

    const handleSwitchRole = (role) => {
        setLoadingRole(role);
        router.post(
            route('demo.switch-role'),
            { role },
            {
                preserveScroll: true,
                onFinish: () => {
                    setLoadingRole(null);
                    setIsOpen(false);
                },
            }
        );
    };

    const roles = [
        {
            key: 'admin',
            title: 'Platform Auditor',
            subtitle: 'admin@propdirect.com',
            badge: 'Admin Regulator',
            icon: Shield,
            color: 'from-indigo-600 to-indigo-800 text-indigo-400 border-indigo-500/30',
            buttonClass: 'bg-indigo-600 hover:bg-indigo-500 text-white',
            desc: 'System audits, secondary password gate, disputes & KYC queues',
        },
        {
            key: 'owner',
            title: 'Verified Landlord',
            subtitle: 'Daw Hlaing Moe (owner@propdirect.com)',
            badge: 'Verified Owner',
            icon: Building2,
            color: 'from-emerald-600 to-teal-800 text-emerald-400 border-emerald-500/30',
            buttonClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
            desc: '6 Yangon units, rent collection hub, reminders & lease drafts',
        },
        {
            key: 'seeker',
            title: 'Tenant / Seeker',
            subtitle: 'Ko Kyaw Swar (seeker@propdirect.com)',
            badge: 'Tenant & Seeker',
            icon: Key,
            color: 'from-blue-600 to-cyan-800 text-blue-400 border-blue-500/30',
            buttonClass: 'bg-blue-600 hover:bg-blue-500 text-white',
            desc: 'Active lease CNT-2026-001, KBZ/Wave pay ledger, viewing scheduler',
        },
        {
            key: 'lawyer',
            title: 'Certified Advocate',
            subtitle: 'Daw Mya Mya (lawyer1@propdirect.com)',
            badge: 'Advocate Lawyer',
            icon: Scale,
            color: 'from-amber-600 to-amber-800 text-amber-400 border-amber-500/30',
            buttonClass: 'bg-amber-600 hover:bg-amber-500 text-white',
            desc: 'Legal desk, grant check & lease consultation inquiries',
        },
    ];

    return (
        <div className="fixed bottom-4 right-4 z-50 print:hidden font-sans">
            {!isOpen ? (
                /* Compact Pill Trigger */
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900/95 dark:bg-zinc-800/95 border border-slate-700/80 dark:border-zinc-700 text-white px-3.5 py-2 text-xs font-bold shadow-xl hover:bg-black dark:hover:bg-zinc-700 hover:scale-105 transition transform backdrop-blur-md"
                    title="Open Portfolio 1-Click Role Switcher"
                >
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    <span>⚡ Demo Role Switcher</span>
                    {currentUser && (
                        <span className="ml-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase font-mono text-slate-300 border border-slate-700">
                            {currentUser.role}
                        </span>
                    )}
                </button>
            ) : (
                /* Expanded Floating Modal Widget */
                <div className="w-[340px] sm:w-[380px] rounded-3xl bg-slate-900/98 text-slate-100 border border-slate-700/90 shadow-2xl p-4.5 space-y-4 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
                                <Zap className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                                    Demo Role Switcher
                                </h4>
                                <p className="text-[10px] text-slate-400">
                                    Instant 1-click portfolio reviewer testing
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                        >
                            <ChevronDown className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Current User Pill */}
                    <div className="rounded-2xl bg-slate-800/80 border border-slate-700/60 p-2.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-200 shrink-0 font-bold text-xs">
                                {currentUser?.name?.charAt(0) || 'G'}
                            </div>
                            <div className="min-w-0">
                                <div className="font-bold text-slate-200 text-xs truncate">
                                    {currentUser ? currentUser.name : 'Public Guest Visitor'}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono truncate">
                                    {currentUser ? currentUser.email : 'Unauthenticated'}
                                </div>
                            </div>
                        </div>
                        {currentUser ? (
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300 capitalize shrink-0">
                                {currentUser.role}
                            </span>
                        ) : (
                            <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[10px] text-slate-300 shrink-0">
                                Guest
                            </span>
                        )}
                    </div>

                    {/* 4 Role Switcher Buttons */}
                    <div className="space-y-2">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Switch Active Account (1-Click)
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                            {roles.map((r) => {
                                const IconComponent = r.icon;
                                const isCurrent = currentUser?.role === r.key;
                                const isLoading = loadingRole === r.key;

                                return (
                                    <button
                                        key={r.key}
                                        type="button"
                                        disabled={isLoading}
                                        onClick={() => handleSwitchRole(r.key)}
                                        className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left border transition ${
                                            isCurrent
                                                ? 'bg-slate-800 border-emerald-500/50 ring-1 ring-emerald-500/30'
                                                : 'bg-slate-850/60 hover:bg-slate-800/90 border-slate-750 hover:border-slate-650'
                                        }`}
                                    >
                                        <div
                                            className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 bg-gradient-to-br ${r.color} border shadow-xs`}
                                        >
                                            <IconComponent className="h-4 w-4 text-white" />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white">
                                                    {r.title}
                                                </span>
                                                {isCurrent ? (
                                                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 font-mono">
                                                        <Check className="h-3 w-3" /> ACTIVE
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-slate-400 font-mono">
                                                        switch →
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[10px] text-slate-400 truncate">
                                                {r.desc}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick Feature Jump Links */}
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Flagship Feature Shortcuts
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            <a
                                href="/contracts/1"
                                className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition truncate"
                            >
                                <GitCompare className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                <span className="truncate">Diff-Tracker (CNT-1)</span>
                            </a>
                            <a
                                href="/owner/rent-payments"
                                className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition truncate"
                            >
                                <Receipt className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                                <span className="truncate">Rent Scanner</span>
                            </a>
                            <a
                                href="/admin/transactions"
                                className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition truncate"
                            >
                                <TrendingUp className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                                <span className="truncate">Admin Audits</span>
                            </a>
                            <a
                                href="/properties"
                                className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition truncate"
                            >
                                <Globe className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                <span className="truncate">Marketplace</span>
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
