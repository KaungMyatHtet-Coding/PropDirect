import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useLanguage } from '@/Contexts/LanguageContext';
import { formatDisplayDate, formatDisplayDateTime } from '@/utils/dateFormatter';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    Download,
    Eye,
    FileCheck2,
    FileText,
    History,
    Hourglass,
    Image,
    Info,
    Printer,
    Receipt,
    RefreshCw,
    Send,
    ShieldCheck,
    UploadCloud,
    User,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

export default function TenantIndex({ contracts = [], activeContract = null, payments = [], metrics = {} }) {
    const { lang, t } = useLanguage();

    const [selectedPaymentForProof, setSelectedPaymentForProof] = useState(null);
    const [selectedPaymentForReceipt, setSelectedPaymentForReceipt] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);

    // Proof Upload Form
    const proofForm = useForm({
        payment_method: 'kbzpay',
        transaction_reference: '',
        payment_proof_image: null,
        tenant_note: '',
    });

    const handleOpenProofModal = (payment) => {
        setSelectedPaymentForProof(payment);
        setPreviewImage(null);
        proofForm.reset();
        proofForm.setData({
            payment_method: 'kbzpay',
            transaction_reference: '',
            payment_proof_image: null,
            tenant_note: '',
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            proofForm.setData('payment_proof_image', file);
            const reader = new FileReader();
            reader.onload = (event) => setPreviewImage(event.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleProofSubmit = (e) => {
        e.preventDefault();
        if (!selectedPaymentForProof) return;

        proofForm.post(route('rent-payments.upload-proof', selectedPaymentForProof.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSelectedPaymentForProof(null);
                setPreviewImage(null);
                proofForm.reset();
            },
        });
    };

    const handlePrintReceipt = () => {
        window.print();
    };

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
            <Head title={lang === 'mm' ? 'ကျွန်ုပ်၏ အိမ်လခနှင့် ပြေစာမှတ်တမ်း' : 'My Rent & Billing Ledger'} />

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

            <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-6">
                {/* Top Header */}
                <div className="border-b border-slate-200 dark:border-zinc-800 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
                            <Receipt className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                            <span>{lang === 'mm' ? 'ကျွန်ုပ်၏ အိမ်လခမှတ်တမ်း (My Rent Ledger)' : 'My Rent & Billing Ledger'}</span>
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                            {lang === 'mm'
                                ? 'လစဉ်အိမ်လခ ပေးချေမှု အထောက်အထား (KBZPay/WavePay) တင်ရန်နှင့် ဒစ်ဂျစ်တယ်တရားဝင်ပြေစာများ သိမ်းဆည်းရန်'
                                : 'Upload Myanmar digital payment proofs (KBZPay/WavePay), verify billing status, and print official receipts.'}
                        </p>
                    </div>

                    {activeContract && (
                        <Link
                            href={route('contracts.show', activeContract.id)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 text-xs font-bold transition"
                        >
                            <FileText className="h-4 w-4 text-emerald-600" />
                            <span>{lang === 'mm' ? 'စာချုပ်အသေးစိတ် ကြည့်မည်' : 'View Lease Contract'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    )}
                </div>

                {/* 1. Contract Expiry Countdown Card */}
                {activeContract && metrics.days_to_expiry !== null && (
                    <div className={`p-5 rounded-2xl border transition shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 ${
                        metrics.is_expiring_soon
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 ring-2 ring-amber-400/20'
                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800'
                    }`}>
                        <div className="flex items-start gap-3.5">
                            <div className={`p-2.5 rounded-xl ${
                                metrics.is_expiring_soon
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}>
                                <Hourglass className="h-6 w-6" />
                            </div>
                            <div>
                                <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                    {lang === 'mm' ? 'စာချုပ်သက်တမ်း ကုန်ဆုံးရန် ကျန်ရှိချိန်' : 'Lease Expiry Countdown'}
                                </div>
                                <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                                    {metrics.days_to_expiry > 0 ? (
                                        <span>
                                            {metrics.days_to_expiry} {t('contract_expiry_remaining')}
                                        </span>
                                    ) : (
                                        <span className="text-rose-600">Contract Expired</span>
                                    )}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                    {activeContract.property?.title} • {formatDisplayDate(activeContract.start_date)} ~ {formatDisplayDate(activeContract.end_date)}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Link
                                href={route('contracts.show', activeContract.id)}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
                            >
                                {t('contract_renewal_request')}
                            </Link>
                        </div>
                    </div>
                )}

                {/* 2. KPI Metric Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {lang === 'mm' ? 'စုစုပေါင်း ပေးချေပြီးငွေ' : 'Total Paid to Date'}
                        </div>
                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                            {Number(metrics.total_paid || 0).toLocaleString()} Ks
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Verified receipts on record</span>
                        </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {lang === 'mm' ? 'နောက်တစ်ကြိမ် ပေးချေရမည့်ငွေ' : 'Next Payment Due'}
                        </div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                            {Number(metrics.next_due_amount || 0).toLocaleString()} Ks
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                            {metrics.next_due_date ? `Due on ${formatDisplayDate(metrics.next_due_date)}` : 'No upcoming bills'}
                        </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {lang === 'mm' ? 'ရက်ကျော်လွန် ကြွေးကျန်' : 'Overdue Balance'}
                        </div>
                        <div className={`text-2xl font-black mt-1 ${
                            metrics.overdue_balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                        }`}>
                            {Number(metrics.overdue_balance || 0).toLocaleString()} Ks
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                            {metrics.overdue_balance > 0 ? 'Urgent payment required' : 'All accounts in good standing'}
                        </div>
                    </div>
                </div>

                {/* 3. Monthly Payments Ledger Table */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs space-y-4">
                    <div className="p-5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <History className="h-4 w-4 text-emerald-600" />
                            <span>{lang === 'mm' ? 'လစဉ် အိမ်လခပေးချေမှု ဇယား' : 'Monthly Rent Payment Schedule'}</span>
                        </h3>
                        <span className="text-xs text-slate-400">
                            {payments.length} billing periods
                        </span>
                    </div>

                    {payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/50 text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">
                                    <tr>
                                        <th className="py-3 px-4">Billing Month</th>
                                        <th className="py-3 px-4">Due Date</th>
                                        <th className="py-3 px-4">Amount</th>
                                        <th className="py-3 px-4">Payment Method</th>
                                        <th className="py-3 px-4">Status</th>
                                        <th className="py-3 px-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 font-medium">
                                    {payments.map((p) => {
                                        const canUpload = p.status === 'pending' || p.status === 'overdue' || p.status === 'rejected';
                                        return (
                                            <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/40">
                                                <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                                    {p.billing_month}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600 dark:text-zinc-300">
                                                    {formatDisplayDate(p.due_date)}
                                                </td>
                                                <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                                    {Number(p.amount).toLocaleString()} Ks
                                                </td>
                                                <td className="py-3 px-4">
                                                    {p.payment_method ? (
                                                        <span className="inline-flex items-center gap-1 uppercase font-bold text-[11px] text-slate-700 dark:text-zinc-300">
                                                            <CreditCard className="h-3 w-3 text-emerald-600" />
                                                            <span>{p.payment_method}</span>
                                                            {p.transaction_reference && (
                                                                <span className="font-mono text-slate-400">({p.transaction_reference})</span>
                                                            )}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400 text-[11px]">Unpaid</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4">
                                                    {getStatusBadge(p.status)}
                                                </td>
                                                <td className="py-3 px-4 text-right space-x-2">
                                                    {canUpload && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenProofModal(p)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-xs"
                                                        >
                                                            <UploadCloud className="h-3.5 w-3.5" />
                                                            <span>{t('rent_submit_proof_btn')}</span>
                                                        </button>
                                                    )}

                                                    {p.status === 'under_review' && (
                                                        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold italic">
                                                            Awaiting Landlord Approval
                                                        </span>
                                                    )}

                                                    {p.status === 'paid' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedPaymentForReceipt(p)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-bold text-xs transition border border-slate-200 dark:border-zinc-700"
                                                        >
                                                            <Receipt className="h-3.5 w-3.5 text-emerald-600" />
                                                            <span>{t('rent_view_receipt_btn')}</span>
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
                        <div className="p-8 text-center text-xs text-slate-500">
                            No billing records generated yet. Rent schedules are created automatically upon contract digital execution.
                        </div>
                    )}
                </div>
            </div>

            {/* ========================================================================= */}
            {/* MODAL 1: SUBMIT PAYMENT PROOF */}
            {/* ========================================================================= */}
            {selectedPaymentForProof && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-2xl space-y-5 my-8">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                                <UploadCloud className="h-5 w-5 text-emerald-600" />
                                <span>{lang === 'mm' ? 'အိမ်လခ ပေးသွင်းမှု အထောက်အထားတင်မည်' : 'Submit Payment Proof'}</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setSelectedPaymentForProof(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Bill Summary Banner */}
                        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
                            <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                                Month: {selectedPaymentForProof.billing_month} • Amount: {Number(selectedPaymentForProof.amount).toLocaleString()} MMK
                            </div>
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                                Due Date: {selectedPaymentForProof.due_date} • Landlord: {selectedPaymentForProof.contract?.owner?.name} ({selectedPaymentForProof.contract?.owner?.phone || 'Verified'})
                            </div>
                        </div>

                        <form onSubmit={handleProofSubmit} className="space-y-4">
                            {/* Payment Method Selector */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                                    {lang === 'mm' ? 'ငွေပေးချေသည့် နည်းလမ်း' : 'Payment Method'} *
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { id: 'kbzpay', label: 'KBZPay' },
                                        { id: 'wavepay', label: 'WavePay' },
                                        { id: 'ayapay', label: 'AYA Pay' },
                                        { id: 'cbpay', label: 'CB Pay' },
                                        { id: 'bank_transfer', label: 'Bank Transfer' },
                                        { id: 'cash', label: 'Cash Payment' },
                                    ].map((m) => (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => proofForm.setData('payment_method', m.id)}
                                            className={`p-2 rounded-xl text-xs font-bold border transition text-center ${
                                                proofForm.data.payment_method === m.id
                                                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                                                    : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300'
                                            }`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Transaction Reference / ID */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                                    {lang === 'mm' ? 'လုပ်ငန်းစဉ် အမှတ် (Transaction ID / Ref No.)' : 'Transaction Reference / Last 6 Digits'}
                                </label>
                                <input
                                    type="text"
                                    value={proofForm.data.transaction_reference}
                                    onChange={(e) => proofForm.setData('transaction_reference', e.target.value)}
                                    placeholder="e.g. 987654 or KBZ-202611-1234"
                                    className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Screenshot Upload */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                                    {lang === 'mm' ? 'ငွေလွှဲပြေစာ ဓာတ်ပုံ / စခရင်ရှော့တ် (Screenshot)' : 'Payment Screenshot / Transfer Slip'} *
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    required
                                    onChange={handleFileChange}
                                    className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 dark:file:bg-emerald-950 dark:file:text-emerald-300 cursor-pointer"
                                />
                                {proofForm.errors.payment_proof_image && (
                                    <p className="text-xs text-rose-500 mt-1">{proofForm.errors.payment_proof_image}</p>
                                )}

                                {previewImage && (
                                    <div className="mt-2 p-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 max-h-48 overflow-hidden">
                                        <img src={previewImage} alt="Preview" className="w-full h-auto max-h-44 object-contain rounded-lg" />
                                    </div>
                                )}
                            </div>

                            {/* Optional Tenant Note */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                                    {lang === 'mm' ? 'အိမ်ရှင်ထံ မှတ်ချက်ပေးပို့ရန်' : 'Note to Landlord (Optional)'}
                                </label>
                                <textarea
                                    rows="2"
                                    value={proofForm.data.tenant_note}
                                    onChange={(e) => proofForm.setData('tenant_note', e.target.value)}
                                    placeholder="e.g. Paid via Daw Hlaing Moe KBZPay account. Thank you!"
                                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPaymentForProof(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={proofForm.processing}
                                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                                >
                                    {proofForm.processing ? 'Uploading...' : 'Confirm Payment Proof'}
                                </button>
                            </div>
                        </form>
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
