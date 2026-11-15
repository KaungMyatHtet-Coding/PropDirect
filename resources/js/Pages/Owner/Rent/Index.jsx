import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useLanguage } from '@/Contexts/LanguageContext';
import { formatDisplayDate, formatDisplayDateTime } from '@/utils/dateFormatter';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    ExternalLink,
    Eye,
    FileCheck2,
    FileText,
    History,
    Hourglass,
    Image,
    MessageCircle,
    MessageSquare,
    Paperclip,
    Printer,
    Receipt,
    RefreshCw,
    Send,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    Trash2,
    UploadCloud,
    User,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

export default function Index({ payments, contracts = [], metrics = {}, recentReminderLogs = [], statusFilter = null }) {
    const { lang, t } = useLanguage();

    const [selectedPaymentForReview, setSelectedPaymentForReview] = useState(null);
    const [selectedPaymentForReceipt, setSelectedPaymentForReceipt] = useState(null);
    const [rejectMode, setRejectMode] = useState(false);
    const [activeTab, setActiveTab] = useState('payments'); // 'payments' or 'reminders'

    // Form to trigger reminders scanner
    const triggerForm = useForm({});
    const handleTriggerReminders = (e) => {
        e.preventDefault();
        triggerForm.post(route('owner.rent-payments.trigger-reminders'));
    };

    // Form for approving proof
    const approveForm = useForm({
        owner_remark: 'Payment received and verified by Landlord.',
    });

    const handleApprove = (e) => {
        e.preventDefault();
        if (!selectedPaymentForReview) return;
        approveForm.post(route('owner.rent-payments.approve', selectedPaymentForReview.id), {
            preserveScroll: true,
            onSuccess: () => setSelectedPaymentForReview(null),
        });
    };

    // Form for rejecting proof
    const rejectForm = useForm({
        owner_remark: '',
    });

    const handleReject = (e) => {
        e.preventDefault();
        if (!selectedPaymentForReview) return;
        rejectForm.post(route('owner.rent-payments.reject', selectedPaymentForReview.id), {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedPaymentForReview(null);
                setRejectMode(false);
                rejectForm.reset();
            },
        });
    };

    const handlePrintReceipt = () => {
        window.print();
    };

    const paymentList = payments?.data || [];

    const getStatusBadge = (status) => {
        switch (status) {
            case 'paid':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{t('rent_status_paid')}</span>
                    </span>
                );
            case 'under_review':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 animate-pulse">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{t('rent_status_under_review')}</span>
                    </span>
                );
            case 'overdue':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>{t('rent_status_overdue')}</span>
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                        <span>{t('rent_status_rejected')}</span>
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                        <span>{t('rent_status_pending')}</span>
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={lang === 'mm' ? 'အိမ်လခ ကောက်ခံမှုနှင့် သတိပေးချက်စနစ်' : 'Rent Collection & Reminder Hub'} />

            {/* Print receipt styles */}
            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    aside, header, nav, .no-print, button:not(.print-btn), .print-hide {
                        display: none !important;
                    }
                    body, main {
                        background: white !important;
                        color: black !important;
                    }
                    .receipt-print-area {
                        display: block !important;
                        border: 2px solid #0f172a !important;
                        padding: 24px !important;
                    }
                }
            `}} />

            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-6">
                {/* Header */}
                <div className="border-b border-slate-200 dark:border-zinc-800 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
                            <Receipt className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                            <span>{lang === 'mm' ? 'အိမ်လခ စီမံခန့်ခွဲမှုနှင့် အလိုအလျောက်သတိပေးစနစ်' : 'Rent Collection & Reminder Hub'}</span>
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                            {lang === 'mm'
                                ? 'အိမ်ငှားများ ပေးပို့ထားသော KBZPay/WavePay ငွေလွှဲပြေစာများကို စိစစ်အတည်ပြုပြီး တရားဝင်ဒစ်ဂျစ်တယ်ပြေစာ ထုတ်ပေးပါ'
                                : 'Verify tenant payment proofs, issue official digital receipts, and trigger multi-channel reminders.'}
                        </p>
                    </div>

                    {/* Auto-Reminder Trigger Button */}
                    <button
                        type="button"
                        onClick={handleTriggerReminders}
                        disabled={triggerForm.processing}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                    >
                        <RefreshCw className={`h-4 w-4 ${triggerForm.processing ? 'animate-spin' : ''}`} />
                        <span>{triggerForm.processing ? 'Scanning & Dispatching...' : t('rent_trigger_reminders_btn')}</span>
                    </button>
                </div>

                {/* KPI Metrics Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Monthly Expected
                        </div>
                        <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                            {Number(metrics.monthly_expected || 0).toLocaleString()} Ks
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Across active units
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Collected This Month
                        </div>
                        <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                            {Number(metrics.collected_this_month || 0).toLocaleString()} Ks
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Receipts issued
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-amber-300 dark:border-amber-800/80 bg-amber-50/20 shadow-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                            Under Review
                        </div>
                        <div className="text-xl font-black text-amber-700 dark:text-amber-300 mt-1 flex items-center gap-2">
                            <span>{metrics.under_review_count || 0}</span>
                            {metrics.under_review_count > 0 && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                                    Action Needed
                                </span>
                            )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Proof uploaded
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                            Overdue Payments
                        </div>
                        <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
                            {metrics.overdue_count || 0}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Past due date
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Expiring Leases (&lt;30d)
                        </div>
                        <div className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                            {metrics.expiring_contracts_count || 0}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Eligible for renewal
                        </div>
                    </div>
                </div>

                {/* Tabs Selector: Rent Payments Ledger vs Automated Reminder Logs */}
                <div className="flex border-b border-slate-200 dark:border-zinc-800">
                    <button
                        type="button"
                        onClick={() => setActiveTab('payments')}
                        className={`flex items-center gap-2 py-3 px-5 text-xs font-bold border-b-2 transition ${
                            activeTab === 'payments'
                                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white'
                        }`}
                    >
                        <Receipt className="h-4 w-4" />
                        <span>Rent Payments Ledger ({payments?.total || paymentList.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('reminders')}
                        className={`flex items-center gap-2 py-3 px-5 text-xs font-bold border-b-2 transition ${
                            activeTab === 'reminders'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white'
                        }`}
                    >
                        <Send className="h-4 w-4" />
                        <span>Automated Reminder Logs ({recentReminderLogs.length})</span>
                    </button>
                </div>

                {/* TAB 1: RENT PAYMENTS LEDGER */}
                {activeTab === 'payments' && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs space-y-4">
                        {/* Sub-Filters */}
                        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 mr-2">Filter Status:</span>
                            {[
                                { id: '', label: 'All Bills' },
                                { id: 'under_review', label: 'Under Review' },
                                { id: 'pending', label: 'Pending' },
                                { id: 'overdue', label: 'Overdue' },
                                { id: 'paid', label: 'Paid' },
                            ].map((f) => {
                                const isCurrent = (statusFilter || '') === f.id;
                                return (
                                    <Link
                                        key={f.id}
                                        href={route('owner.rent-payments.index', f.id ? { status: f.id } : {})}
                                        preserveScroll
                                        className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                                            isCurrent
                                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                                : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                                        }`}
                                    >
                                        {f.label}
                                    </Link>
                                );
                            })}
                        </div>

                        {paymentList.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/50 text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">
                                        <tr>
                                            <th className="py-3 px-4">Month / Unit</th>
                                            <th className="py-3 px-4">Tenant</th>
                                            <th className="py-3 px-4">Due Date</th>
                                            <th className="py-3 px-4">Amount</th>
                                            <th className="py-3 px-4">Method / Ref</th>
                                            <th className="py-3 px-4">Status</th>
                                            <th className="py-3 px-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 font-medium">
                                        {paymentList.map((p) => {
                                            const isReview = p.status === 'under_review';
                                            return (
                                                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/40">
                                                    <td className="py-3 px-4">
                                                        <div className="font-mono font-bold text-slate-900 dark:text-white">
                                                            {p.billing_month}
                                                        </div>
                                                        <div className="text-[11px] text-slate-400 truncate max-w-xs">
                                                            {p.contract?.property?.title}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="font-bold text-slate-900 dark:text-white">
                                                            {p.contract?.tenant?.name}
                                                        </div>
                                                        <div className="text-[11px] text-slate-400">
                                                            {p.contract?.tenant?.phone || 'Verified'}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-600 dark:text-zinc-300">
                                                        {formatDisplayDate(p.due_date)}
                                                    </td>
                                                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                                        {Number(p.amount).toLocaleString()} Ks
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {p.payment_method ? (
                                                            <div className="uppercase font-bold text-[11px] text-slate-800 dark:text-zinc-200">
                                                                {p.payment_method}
                                                                {p.transaction_reference && (
                                                                    <span className="block font-mono text-[10px] text-slate-400 lowercase">
                                                                        ref: {p.transaction_reference}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400 text-[11px]">—</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {getStatusBadge(p.status)}
                                                    </td>
                                                    <td className="py-3 px-4 text-right space-x-2">
                                                        {isReview && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedPaymentForReview(p);
                                                                    setRejectMode(false);
                                                                }}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition shadow-xs"
                                                            >
                                                                <Eye className="h-3.5 w-3.5" />
                                                                <span>Review Proof</span>
                                                            </button>
                                                        )}

                                                        {p.status === 'paid' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedPaymentForReceipt(p)}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold transition border border-slate-200 dark:border-zinc-700"
                                                            >
                                                                <Receipt className="h-3 w-3 text-emerald-600" />
                                                                <span>Receipt</span>
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-12 text-center text-xs text-slate-500">
                                No rent payment records found for the selected filter.
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: AUTOMATED REMINDER LOGS (TELEGRAM + IN-APP) */}
                {activeTab === 'reminders' && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs space-y-4">
                        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Send className="h-4 w-4 text-indigo-600" />
                                    <span>Outbound Reminder Logs & Delivery Audit</span>
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Audited log of Telegram Bot and In-App messages sent for rent due alerts, overdue warnings, and contract expiries.
                                </p>
                            </div>
                            <span className="text-xs font-mono text-slate-400">
                                {recentReminderLogs.length} events logged
                            </span>
                        </div>

                        {recentReminderLogs.length > 0 ? (
                            <div className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
                                {recentReminderLogs.map((log) => (
                                    <div key={log.id} className="p-4.5 hover:bg-slate-50/50 dark:hover:bg-zinc-800/40 space-y-2">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                                    log.reminder_type.includes('overdue')
                                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                        : log.reminder_type.includes('expiring')
                                                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                }`}>
                                                    {log.reminder_type.replace(/_/g, ' ')}
                                                </span>

                                                <span className="font-bold text-slate-900 dark:text-white">
                                                    Recipient: {log.recipient?.name}
                                                </span>

                                                {log.contract && (
                                                    <span className="font-mono text-[11px] text-slate-400">
                                                        ({log.contract.contract_code} • {log.contract.property?.title})
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                                    log.telegram_status === 'sent'
                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                }`}>
                                                    Channel: {log.channel} ({log.telegram_status})
                                                </span>
                                                <span className="text-[11px] font-mono text-slate-400">
                                                    {log.created_at ? formatDisplayDateTime(log.created_at) : ''}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 font-mono text-[11px] text-slate-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed border border-slate-200/60 dark:border-zinc-700/60">
                                            {log.message_payload}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center text-xs text-slate-500">
                                No reminder dispatch logs recorded yet. Click "Run Auto-Reminder Scanner Now" above to trigger an automated scan.
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ========================================================================= */}
            {/* MODAL 1: OWNER PAYMENT PROOF REVIEW & APPROVAL */}
            {/* ========================================================================= */}
            {selectedPaymentForReview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-xl w-full p-6 shadow-2xl space-y-5 my-8">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                                <Receipt className="h-5 w-5 text-amber-500" />
                                <span>Verify Tenant Payment Proof</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setSelectedPaymentForReview(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Payment & Tenant Overview */}
                        <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800">
                            <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-bold">Billing Month</span>
                                <strong className="text-slate-900 dark:text-white font-mono">{selectedPaymentForReview.billing_month}</strong>
                            </div>
                            <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-bold">Amount Due</span>
                                <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{Number(selectedPaymentForReview.amount).toLocaleString()} MMK</strong>
                            </div>
                            <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-bold">Tenant</span>
                                <div className="text-slate-900 dark:text-white font-bold">{selectedPaymentForReview.contract?.tenant?.name}</div>
                                <div className="text-[11px] text-slate-500">{selectedPaymentForReview.contract?.tenant?.phone || 'Verified'}</div>
                            </div>
                            <div>
                                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Method</span>
                                <div className="font-bold text-slate-900 dark:text-white uppercase">
                                    {selectedPaymentForReview.payment_method || 'KBZPay'}
                                </div>
                                {selectedPaymentForReview.transaction_reference && (
                                    <div className="font-mono text-[11px] text-slate-500">
                                        Ref: {selectedPaymentForReview.transaction_reference}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Tenant Note */}
                        {selectedPaymentForReview.tenant_note && (
                            <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 italic">
                                <strong>Tenant Note:</strong> "{selectedPaymentForReview.tenant_note}"
                            </div>
                        )}

                        {/* Screenshot Preview */}
                        <div>
                            <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                                Uploaded Transfer Proof (Screenshot):
                            </span>
                            {selectedPaymentForReview.payment_proof_image ? (
                                <div className="rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-hidden max-h-72 flex items-center justify-center bg-black/5 dark:bg-white/5">
                                    <img
                                        src={`/storage/${selectedPaymentForReview.payment_proof_image}`}
                                        alt="Payment Proof"
                                        className="w-full h-auto max-h-70 object-contain"
                                    />
                                </div>
                            ) : (
                                <div className="p-6 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                                    No image attached.
                                </div>
                            )}
                        </div>

                        {/* Action Decision Form */}
                        {!rejectMode ? (
                            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-zinc-800">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                                        Landlord Verification Remark (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={approveForm.data.owner_remark}
                                        onChange={(e) => approveForm.setData('owner_remark', e.target.value)}
                                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white"
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setRejectMode(true)}
                                        className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                                    >
                                        Decline Proof
                                    </button>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPaymentForReview(null)}
                                            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleApprove}
                                            disabled={approveForm.processing}
                                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50 flex items-center gap-1.5"
                                        >
                                            <CheckCircle2 className="h-4 w-4" />
                                            <span>{approveForm.processing ? 'Approving...' : t('rent_approve_btn')}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Decline Form */
                            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                                <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                                    State reason for declining this payment proof:
                                </div>
                                <textarea
                                    rows="2"
                                    required
                                    value={rejectForm.data.owner_remark}
                                    onChange={(e) => rejectForm.setData('owner_remark', e.target.value)}
                                    placeholder="e.g. Transaction amount does not match, or reference number is unreadable..."
                                    className="w-full text-xs p-2.5 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white"
                                />

                                <div className="flex items-center justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setRejectMode(false)}
                                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleReject}
                                        disabled={!rejectForm.data.owner_remark || rejectForm.processing}
                                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                                    >
                                        Confirm Rejection
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL 2: DIGITAL RENT RECEIPT (PRINT-READY) */}
            {/* ========================================================================= */}
            {selectedPaymentForReceipt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-xl w-full p-8 shadow-2xl space-y-6 my-8">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3 no-print">
                            <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                                OFFICIAL RENT PAYMENT RECEIPT
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handlePrintReceipt}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200 transition"
                                >
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>Print Receipt</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedPaymentForReceipt(null)}
                                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Official Receipt Printable Area */}
                        <div className="receipt-print-area space-y-6 p-6 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200 dark:border-zinc-700">
                            {/* Receipt Header */}
                            <div className="flex items-start justify-between border-b border-slate-200 dark:border-zinc-700 pb-4">
                                <div>
                                    <div className="text-[11px] font-mono uppercase text-emerald-600 dark:text-emerald-400 font-black">
                                        PropDirect Verified P2P Rental
                                    </div>
                                    <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                        Rent Payment Receipt
                                    </h4>
                                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                                        တရားဝင် အိမ်လခ လက်ခံရရှိကြောင်း ပြေစာ
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-mono text-xs font-black text-slate-900 dark:text-white">
                                        {selectedPaymentForReceipt.receipt_number || 'RCP-PENDING'}
                                    </div>
                                    <div className="text-[11px] text-slate-400 font-mono">
                                        Date: {selectedPaymentForReceipt.paid_at ? formatDisplayDateTime(selectedPaymentForReceipt.paid_at) : 'Today'}
                                    </div>
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Tenant (အိမ်ငှား)</span>
                                    <strong className="text-slate-900 dark:text-white">{selectedPaymentForReceipt.contract?.tenant?.name}</strong>
                                    <div className="text-[11px] text-slate-500">{selectedPaymentForReceipt.contract?.tenant?.phone || 'Verified'}</div>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Landlord (အိမ်ရှင်)</span>
                                    <strong className="text-slate-900 dark:text-white">{selectedPaymentForReceipt.contract?.owner?.name}</strong>
                                    <div className="text-[11px] text-slate-500">{selectedPaymentForReceipt.contract?.owner?.phone || 'Verified'}</div>
                                </div>
                            </div>

                            {/* Property & Billing Month */}
                            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs space-y-1">
                                <div className="text-slate-400 text-[10px] uppercase font-bold">Leased Property Unit</div>
                                <div className="font-bold text-slate-900 dark:text-white">
                                    {selectedPaymentForReceipt.contract?.property?.title}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Billing Month: <strong>{selectedPaymentForReceipt.billing_month}</strong> • Contract Code: {selectedPaymentForReceipt.contract?.contract_code}
                                </div>
                            </div>

                            {/* Amount & Method Table */}
                            <div className="border-t border-b border-slate-200 dark:border-zinc-700 py-3 flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                                        Total Amount Received
                                    </div>
                                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                                        Via {selectedPaymentForReceipt.payment_method || 'KBZPay'}
                                        {selectedPaymentForReceipt.transaction_reference && ` (Ref: ${selectedPaymentForReceipt.transaction_reference})`}
                                    </div>
                                </div>
                                <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                                    {Number(selectedPaymentForReceipt.amount).toLocaleString()} MMK
                                </div>
                            </div>

                            {/* Verified Seal */}
                            <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                                    <ShieldCheck className="h-4 w-4" />
                                    <span>Verified by Landlord on PropDirect</span>
                                </div>
                                <div className="font-mono text-[10px] text-slate-400">
                                    SECURE-DIGITAL-LEDGER
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
