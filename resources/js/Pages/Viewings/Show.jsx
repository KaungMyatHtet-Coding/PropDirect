import React, { useState, useEffect, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useLanguage } from '@/Contexts/LanguageContext';
import { normalizeToUnicode, isZawgyi } from '@/utils/myanmarFontTools';
import { formatDisplayDate, formatDisplayDateTime } from '@/utils/dateFormatter';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    MessageSquare,
    Send,
    Building2,
    Calendar,
    Clock,
    Phone,
    Unlock,
    ShieldCheck,
    ShieldAlert,
    AlertTriangle,
    ArrowLeft,
    CheckCheck,
    User,
    Lock,
    Flag,
    X,
} from 'lucide-react';

export default function ViewingShow({ viewing, isPrivacyShielded = false }) {
    const { lang, t } = useLanguage();
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const messagesEndRef = useRef(null);
    const [disputeModalOpen, setDisputeModalOpen] = useState(false);

    const isSeeker = currentUser?.id === viewing.seeker_id;
    const isOwner = currentUser?.id === viewing.owner_id;
    const isAdmin = currentUser?.role === 'admin';

    const otherParty = isSeeker ? viewing.owner : viewing.seeker;

    const messageForm = useForm({
        message: '',
    });

    const disputeForm = useForm({
        dispute_reason: '',
    });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [viewing.messages]);

    const handleMessageBlur = () => {
        if (messageForm.data.message && isZawgyi(messageForm.data.message)) {
            messageForm.setData('message', normalizeToUnicode(messageForm.data.message));
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!messageForm.data.message.trim()) return;

        messageForm.post(route('viewing.messages.store', viewing.id), {
            preserveScroll: true,
            onSuccess: () => {
                messageForm.reset('message');
                scrollToBottom();
            },
        });
    };

    const handleDisputeSubmit = (e) => {
        e.preventDefault();
        if (!disputeForm.data.dispute_reason.trim()) return;

        disputeForm.post(route('viewing.dispute', viewing.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDisputeModalOpen(false);
                disputeForm.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={isOwner ? route('owner.viewings.index') : route('my-viewings.index')}
                            className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2 text-slate-500 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700 transition"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                Direct In-App Chat • Viewing #{viewing.id}
                            </span>
                            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate max-w-xl">
                                {otherParty?.name}
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {viewing.is_disputed ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 dark:bg-rose-900/60 px-3 py-1 text-xs font-bold text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700">
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                                <span>Disputed Case (အငြင်းပွားမှု တိုင်ကြားထားသည်)</span>
                            </span>
                        ) : !isAdmin && (
                            <button
                                type="button"
                                onClick={() => setDisputeModalOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/70 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 transition"
                            >
                                <Flag className="h-3.5 w-3.5" />
                                <span>{lang === 'mm' ? 'ပြဿနာတိုင်ကြားမည်' : 'Report / Flag to Admin'}</span>
                            </button>
                        )}

                        {viewing.contact_unlocked ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                <Unlock className="h-3.5 w-3.5" />
                                Contact Unlocked
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                <Lock className="h-3.5 w-3.5" />
                                Contact Protected
                            </span>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Chat: ${otherParty?.name} - PropDirect`} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left Sidebar: Viewing & Participant Summary (Col 1) */}
                    <div className="lg:col-span-1 space-y-5">
                        {/* Property Card */}
                        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Property Context
                            </span>
                            <div className="mt-2 flex items-start gap-3">
                                <div className="h-12 w-12 rounded-xl bg-slate-900 overflow-hidden shrink-0">
                                    {viewing.property?.images && viewing.property.images.length > 0 ? (
                                        <img
                                            src={`/storage/${viewing.property.images[0]}`}
                                            alt={viewing.property.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                                            <Building2 className="h-6 w-6" />
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                        <Link
                                            href={route('properties.show', viewing.property?.slug)}
                                            className="hover:underline hover:text-emerald-600"
                                        >
                                            {viewing.property?.title}
                                        </Link>
                                    </h4>
                                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                        📍 {viewing.property?.township}
                                    </p>
                                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                                        {Number(viewing.property?.price).toLocaleString()} Ks
                                    </p>
                                </div>
                            </div>

                            {/* Appointment Info */}
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-1.5 text-xs">
                                <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400">
                                    <span>Status:</span>
                                    <span className="font-bold capitalize text-slate-800 dark:text-zinc-200">
                                        {viewing.status}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400">
                                    <span>Date:</span>
                                    <strong className="text-slate-800 dark:text-zinc-200">
                                        {formatDisplayDate(viewing.rescheduled_date || viewing.preferred_date)}
                                    </strong>
                                </div>
                                <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400">
                                    <span>Time:</span>
                                    <strong className="text-slate-800 dark:text-zinc-200">
                                        {viewing.rescheduled_time || viewing.preferred_time}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        {/* Other Party Profile Card */}
                        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {isSeeker ? 'Landlord Profile' : 'Seeker Profile'}
                            </span>
                            <div className="mt-3 flex items-center gap-3">
                                {otherParty?.avatar ? (
                                    <img
                                        src={`/storage/${otherParty.avatar}`}
                                        alt={otherParty.name}
                                        className="h-10 w-10 rounded-xl object-cover ring-2 ring-emerald-500/20"
                                    />
                                ) : (
                                    <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center font-bold text-emerald-700 dark:text-emerald-400 text-xs">
                                        {otherParty?.name?.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                                        {otherParty?.name}
                                    </div>
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold capitalize">
                                        {otherParty?.role === 'owner' ? 'Verified Landlord' : otherParty?.occupation || 'Seeker'}
                                    </span>
                                </div>
                            </div>

                            {/* Unlocked phone call */}
                            {viewing.contact_unlocked && otherParty?.phone ? (
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800">
                                    <a
                                        href={`tel:${otherParty.phone}`}
                                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2 text-xs font-bold text-white shadow-xs transition"
                                    >
                                        <Phone className="h-3.5 w-3.5" />
                                        <span>Call {otherParty.phone}</span>
                                    </a>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Right: Message Stream & Input Box (Col 3) */}
                    <div className="lg:col-span-3 flex flex-col h-[650px] rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
                        {/* Chat Header */}
                        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/40 shrink-0">
                            <div className="flex items-center gap-2">
                                <div className={`h-2.5 w-2.5 rounded-full ${viewing.is_disputed ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
                                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                                    Direct Discussion Thread
                                </span>
                            </div>
                            <span className="text-[11px] text-slate-400">
                                {isPrivacyShielded ? '🔒 Restricted' : `${viewing.messages?.length || 0} messages`}
                            </span>
                        </div>

                        {/* Dispute Status Banner */}
                        {viewing.is_disputed && (
                            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900 text-xs flex items-start gap-2.5 text-rose-800 dark:text-rose-200 shrink-0">
                                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                                <div className="space-y-0.5">
                                    <div className="font-bold">
                                        ⚠️ Active Dispute Case • Reported on {formatDisplayDateTime(viewing.disputed_at)}
                                    </div>
                                    <div className="text-[11px] text-rose-700 dark:text-rose-300">
                                        Reason: "{viewing.dispute_reason}"
                                    </div>
                                    {isAdmin && (
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 pt-0.5">
                                            Regulatory Transcript Access Granted for Administrative Audit
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Main Body: Privacy Shield vs Message Stream */}
                        {isPrivacyShielded ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 dark:bg-zinc-950/40">
                                <div className="h-16 w-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4 shadow-sm">
                                    <ShieldAlert className="h-8 w-8" />
                                </div>
                                <h3 className="text-base font-black text-slate-900 dark:text-white">
                                    🔒 Private End-to-End User Conversation
                                </h3>
                                <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400 max-w-md leading-relaxed">
                                    Admin access is restricted to protect user privacy unless a participant files a dispute report.
                                </p>
                                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white dark:bg-zinc-900 px-4 py-1.5 text-[11px] font-mono text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 shadow-2xs">
                                    <span>Viewing #{viewing.id}</span>
                                    <span>•</span>
                                    <span className="capitalize">{viewing.status}</span>
                                    <span>•</span>
                                    <span className="text-emerald-600 font-bold">Privacy Guard Active</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Scrollable Message Bubbles */}
                                <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-zinc-800">
                                    {viewing.messages && viewing.messages.length > 0 ? (
                                        viewing.messages.map((msg) => {
                                            const isMe = msg.sender_id === currentUser?.id;
                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    {!isMe && (
                                                        <div className="h-7 w-7 rounded-lg bg-slate-200 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-zinc-300 shrink-0">
                                                            {msg.sender?.name?.charAt(0) || 'U'}
                                                        </div>
                                                    )}

                                                    <div
                                                        className={`max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-xs leading-relaxed ${
                                                            isMe
                                                                ? 'bg-emerald-600 text-white rounded-br-xs'
                                                                : 'bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 rounded-bl-xs'
                                                        }`}
                                                    >
                                                        <div className="whitespace-pre-wrap">{msg.message}</div>
                                                        <div
                                                            className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                                                isMe ? 'text-emerald-100/80' : 'text-slate-400 dark:text-zinc-500'
                                                            }`}
                                                        >
                                                            <span>
                                                                {new Date(msg.created_at).toLocaleTimeString([], {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                })}
                                                            </span>
                                                            {isMe && msg.read_at && (
                                                                <CheckCheck className="h-3 w-3 text-emerald-200" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                                            <MessageSquare className="h-10 w-10 text-slate-300 dark:text-zinc-700" />
                                            <p className="mt-2 text-xs font-medium">No messages yet. Start the conversation below!</p>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Input Footer */}
                                <div className="p-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/30 shrink-0">
                                    {isAdmin ? (
                                        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3 text-center text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                                            🛡️ Administrator Auditor Mode — Read-Only Dispute Investigation Access
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={messageForm.data.message}
                                                onChange={(e) => messageForm.setData('message', e.target.value)}
                                                onBlur={handleMessageBlur}
                                                placeholder={lang === 'mm' ? 'စာတို ပေးပို့ရန် (Zawgyi သို့မဟုတ် Unicode)...' : 'Type your message (Zawgyi or Unicode)...'}
                                                className="flex-1 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-slate-900 dark:text-zinc-100 px-4 py-2.5 focus:border-emerald-500 focus:ring-emerald-500 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                                                disabled={messageForm.processing}
                                                required
                                            />
                                            <button
                                                type="submit"
                                                disabled={messageForm.processing || !messageForm.data.message.trim()}
                                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition disabled:opacity-50"
                                            >
                                                <Send className="h-3.5 w-3.5" />
                                                <span>Send</span>
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ========================================================================= */}
            {/* DISPUTE REPORTING MODAL FOR PARTICIPANTS */}
            {/* ========================================================================= */}
            {disputeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                                <Flag className="h-5 w-5" />
                                <h3 className="text-base font-black text-slate-900 dark:text-white">
                                    {lang === 'mm' ? 'ပြဿနာတိုင်ကြားမည်' : 'Report / Flag to Admin'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDisputeModalOpen(false)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                            {lang === 'mm'
                                ? 'ပွဲစားမှ ကြားခံခတောင်းဆိုခြင်း၊ လိမ်လည်ရန်ကြိုးစားခြင်း သို့မဟုတ် မဖွယ်မရာပြောဆိုခြင်းများ ရှိပါက စီမံခန့်ခွဲသူ (Admin) ထံသို့ တိုင်ကြားနိုင်ပါသည်။ တိုင်ကြားပြီးပါက Admin မှ ဤစကားပြောမှတ်တမ်းကို စစ်ဆေးခွင့်ရရှိမည် ဖြစ်ပါသည်။'
                                : 'Report suspected brokers demanding commission, fraudulent listings, or harassment. Submitting this dispute report grants platform administrators regulatory access to inspect the conversation transcript.'}
                        </p>

                        <form onSubmit={handleDisputeSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                                    {lang === 'mm' ? 'တိုင်ကြားရသည့် အကြောင်းအရင်း' : 'Reason for Dispute / Report'}
                                </label>
                                <textarea
                                    value={disputeForm.data.dispute_reason}
                                    onChange={(e) => disputeForm.setData('dispute_reason', e.target.value)}
                                    placeholder={lang === 'mm' ? 'ဖြစ်ပွားသည့် ပြဿနာအကြောင်း အသေးစိတ် ရေးသားပါ...' : 'Describe the issue (e.g. Unverified broker demanding 1-month agent fee, fake photos, harassment)...'}
                                    rows={4}
                                    className="w-full rounded-xl border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-slate-900 dark:text-zinc-100 p-3 focus:border-rose-500 focus:ring-rose-500"
                                    required
                                />
                                {disputeForm.errors.dispute_reason && (
                                    <p className="mt-1 text-xs text-rose-500 font-medium">
                                        {disputeForm.errors.dispute_reason}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setDisputeModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={disputeForm.processing || !disputeForm.data.dispute_reason.trim()}
                                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white shadow-xs transition disabled:opacity-50"
                                >
                                    {disputeForm.processing ? 'Submitting...' : 'Submit Report (တိုင်ကြားမည်)'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
