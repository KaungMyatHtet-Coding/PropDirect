<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use App\Models\Contract;
use App\Models\ReminderLog;
use App\Models\RentPayment;
use App\Services\MyanmarFontService;
use App\Services\RentManagementService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RentPaymentController extends Controller
{
    /**
     * Tenant Rent & Expiry Dashboard.
     */
    public function tenantIndex(Request $request): Response
    {
        $user = $request->user();

        // Admin separation
        if ($user->isAdmin()) {
            abort(403, 'Administrators cannot access tenant rent ledger.');
        }

        $contracts = Contract::with(['property', 'owner'])
            ->where('tenant_id', $user->id)
            ->get();

        $activeContract = $contracts->firstWhere('status', 'active');
        $daysToExpiry = null;
        if ($activeContract && $activeContract->end_date) {
            $daysToExpiry = Carbon::today()->diffInDays(Carbon::parse($activeContract->end_date)->startOfDay(), false);
        }

        $payments = RentPayment::with(['contract.property', 'contract.owner', 'verifier'])
            ->whereIn('contract_id', $contracts->pluck('id'))
            ->orderBy('due_date', 'asc')
            ->get();

        $today = Carbon::today()->toDateString();
        $nextDuePayment = $payments->whereIn('status', ['pending', 'under_review'])
            ->where('due_date', '>=', $today)
            ->sortBy('due_date')
            ->first();

        $metrics = [
            'total_paid' => (float) $payments->where('status', 'paid')->sum('amount'),
            'next_due_amount' => $nextDuePayment ? (float) $nextDuePayment->amount : 0,
            'next_due_date' => $nextDuePayment?->due_date?->toDateString(),
            'overdue_balance' => (float) $payments->where('status', 'overdue')->sum('amount'),
            'days_to_expiry' => $daysToExpiry,
            'is_expiring_soon' => $daysToExpiry !== null && $daysToExpiry <= 30 && $daysToExpiry >= 0,
        ];

        return Inertia::render('Rent/TenantIndex', [
            'contracts' => $contracts,
            'activeContract' => $activeContract,
            'payments' => $payments,
            'metrics' => $metrics,
        ]);
    }

    /**
     * Tenant uploads payment proof screenshot and transaction reference.
     */
    public function uploadProof(Request $request, RentPayment $rentPayment): RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            abort(403, 'Administrators cannot submit payment proof.');
        }

        abort_unless(
            $rentPayment->contract->tenant_id === $user->id,
            403,
            'You are not authorized to submit payments for this contract.'
        );

        $validated = $request->validate([
            'payment_method' => ['required', 'string', 'in:kbzpay,wavepay,ayapay,cbpay,bank_transfer,cash'],
            'transaction_reference' => ['nullable', 'string', 'max:100'],
            'payment_proof_image' => ['required', 'image', 'max:5120'], // 5MB max
            'tenant_note' => ['nullable', 'string', 'max:500'],
        ]);

        $path = $request->file('payment_proof_image')->store('payment_proofs', 'public');

        $rentPayment->update([
            'payment_method' => $validated['payment_method'],
            'transaction_reference' => $validated['transaction_reference'] ?? null,
            'payment_proof_image' => $path,
            'tenant_note' => ! empty($validated['tenant_note'])
                ? MyanmarFontService::normalizeToUnicode($validated['tenant_note'])
                : null,
            'status' => 'under_review',
        ]);

        // Notify Landlord
        $owner = $rentPayment->contract->owner;
        if ($owner) {
            AppNotification::create([
                'user_id' => $owner->id,
                'title' => 'Payment Proof Uploaded (' . strtoupper($validated['payment_method']) . ')',
                'message' => "Tenant {$user->name} submitted payment proof for billing month {$rentPayment->billing_month} (" . number_format($rentPayment->amount) . " MMK). Please verify and issue receipt.",
                'type' => 'rent_proof_uploaded',
                'action_url' => route('owner.rent-payments.index'),
            ]);
        }

        return back()->with('success', 'Payment proof submitted! Landlord has been notified for verification.');
    }

    /**
     * Owner Rent Collection & Automated Reminder Hub.
     */
    public function ownerIndex(Request $request): Response
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            abort(403, 'Administrators cannot access owner rent ledger directly.');
        }

        $contracts = Contract::with(['property', 'tenant'])
            ->where('owner_id', $user->id)
            ->get();

        $contractIds = $contracts->pluck('id');

        $statusFilter = $request->query('status');
        $query = RentPayment::with(['contract.property', 'contract.tenant', 'verifier'])
            ->whereIn('contract_id', $contractIds);

        if ($statusFilter && in_array($statusFilter, ['pending', 'under_review', 'paid', 'overdue', 'rejected'])) {
            $query->where('status', $statusFilter);
        }

        $payments = $query->orderBy('due_date', 'desc')->paginate(15)->withQueryString();

        // Calculate KPI Metrics
        $currentMonth = Carbon::today()->format('Y-m');
        $allPayments = RentPayment::whereIn('contract_id', $contractIds)->get();

        $activeContracts = $contracts->where('status', 'active');
        $expiringContractsCount = $activeContracts->filter(function ($c) {
            if (! $c->end_date) return false;
            $diff = Carbon::today()->diffInDays(Carbon::parse($c->end_date)->startOfDay(), false);
            return $diff >= 0 && $diff <= 30;
        })->count();

        $metrics = [
            'monthly_expected' => (float) $activeContracts->sum('monthly_rent'),
            'collected_this_month' => (float) $allPayments->where('status', 'paid')
                ->filter(fn ($p) => $p->paid_at && $p->paid_at->format('Y-m') === $currentMonth)
                ->sum('amount'),
            'under_review_count' => $allPayments->where('status', 'under_review')->count(),
            'overdue_count' => $allPayments->where('status', 'overdue')->count(),
            'expiring_contracts_count' => $expiringContractsCount,
            'total_units' => $contracts->count(),
        ];

        // Recent Reminder Logs
        $recentReminderLogs = ReminderLog::with(['contract.property', 'recipient'])
            ->whereIn('contract_id', $contractIds)
            ->latest()
            ->take(20)
            ->get();

        return Inertia::render('Owner/Rent/Index', [
            'payments' => $payments,
            'contracts' => $contracts,
            'metrics' => $metrics,
            'recentReminderLogs' => $recentReminderLogs,
            'statusFilter' => $statusFilter,
        ]);
    }

    /**
     * Owner approves rent payment proof and generates official digital receipt.
     */
    public function approveProof(Request $request, RentPayment $rentPayment): RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            abort(403, 'Administrators cannot verify payments.');
        }

        abort_unless(
            $rentPayment->contract->owner_id === $user->id,
            403,
            'You are not authorized to verify payments for this contract.'
        );

        $request->validate([
            'owner_remark' => ['nullable', 'string', 'max:500'],
        ]);

        // Generate clean unique receipt number: RCP-YYYYMM-XXXXXX
        $receiptNumber = 'RCP-' . date('Ym') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));

        $rentPayment->update([
            'status' => 'paid',
            'paid_at' => now(),
            'receipt_number' => $receiptNumber,
            'verified_by' => $user->id,
            'owner_remark' => $request->filled('owner_remark')
                ? MyanmarFontService::normalizeToUnicode($request->owner_remark)
                : 'Payment received and verified by Landlord.',
        ]);

        // Notify Tenant
        $tenant = $rentPayment->contract->tenant;
        if ($tenant) {
            AppNotification::create([
                'user_id' => $tenant->id,
                'title' => 'Payment Verified & Receipt Issued! 🎉',
                'message' => "Landlord {$user->name} verified your rent for month {$rentPayment->billing_month}. Official Receipt No: {$receiptNumber}.",
                'type' => 'rent_receipt_issued',
                'action_url' => route('my-rent.index'),
            ]);
        }

        return back()->with('success', "Payment approved! Digital receipt {$receiptNumber} generated.");
    }

    /**
     * Owner rejects payment proof with a remark.
     */
    public function rejectProof(Request $request, RentPayment $rentPayment): RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            abort(403, 'Administrators cannot reject payments.');
        }

        abort_unless(
            $rentPayment->contract->owner_id === $user->id,
            403,
            'You are not authorized to manage payments for this contract.'
        );

        $request->validate([
            'owner_remark' => ['required', 'string', 'max:500'],
        ]);

        $rentPayment->update([
            'status' => 'rejected',
            'owner_remark' => MyanmarFontService::normalizeToUnicode($request->owner_remark),
        ]);

        // Notify Tenant
        $tenant = $rentPayment->contract->tenant;
        if ($tenant) {
            AppNotification::create([
                'user_id' => $tenant->id,
                'title' => 'Payment Proof Declined',
                'message' => "Your payment proof for {$rentPayment->billing_month} was declined by Landlord. Reason: {$request->owner_remark}. Please review and re-upload.",
                'type' => 'rent_proof_rejected',
                'action_url' => route('my-rent.index'),
            ]);
        }

        return back()->with('success', 'Payment proof marked as rejected. Tenant has been notified to re-upload.');
    }

    /**
     * Trigger on-demand automated reminder scanner.
     */
    public function triggerReminders(Request $request): RedirectResponse
    {
        $user = $request->user();

        // Run scanner
        $stats = RentManagementService::runAutomatedReminders($user);

        return back()->with(
            'success',
            "Automated Reminder Scan Complete! Dispatched {$stats['total_dispatched']} reminder(s) ({$stats['overdue_count']} overdue, {$stats['upcoming_count']} upcoming, {$stats['expiring_count']} expiry alerts)."
        );
    }
}
