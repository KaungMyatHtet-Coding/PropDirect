<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contract;
use App\Models\LawyerInquiry;
use App\Models\ReminderLog;
use App\Models\RentPayment;
use App\Models\ViewingRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminTransactionController extends Controller
{
    /**
     * Display unified platform transaction audit overview.
     */
    public function index(Request $request): Response
    {
        $viewings = ViewingRequest::with([
            'property:id,slug,title,price,listing_type,township',
            'seeker:id,name,phone,email',
            'owner:id,name,phone,email',
        ])
            ->latest()
            ->paginate(10, ['*'], 'viewings_page');

        $inquiries = LawyerInquiry::with([
            'lawyerProfile',
            'lawyerUser:id,name,phone,email',
            'client:id,name,phone,email',
            'property:id,slug,title,price',
        ])
            ->latest()
            ->paginate(10, ['*'], 'inquiries_page');

        $contracts = Contract::with([
            'property:id,slug,title,price,township',
            'owner:id,name,email',
            'tenant:id,name,email',
            'latestVersion',
        ])
            ->latest()
            ->paginate(10, ['*'], 'contracts_page');

        $rentPayments = RentPayment::with([
            'contract.property:id,title,township',
            'contract.owner:id,name,email',
            'contract.tenant:id,name,email',
        ])
            ->latest()
            ->paginate(10, ['*'], 'rent_page');

        $reminderLogs = ReminderLog::with([
            'contract:id,contract_code',
            'recipient:id,name,email',
        ])
            ->latest()
            ->paginate(10, ['*'], 'reminders_page');

        $metrics = [
            'total_viewings' => ViewingRequest::count(),
            'accepted_viewings' => ViewingRequest::where('status', 'accepted')->count(),
            'completed_viewings' => ViewingRequest::where('status', 'completed')->count(),
            'unlocked_contacts' => ViewingRequest::where('contact_unlocked', true)->count(),
            'total_inquiries' => LawyerInquiry::count(),
            'accepted_inquiries' => LawyerInquiry::where('status', 'accepted')->count(),
            'completed_inquiries' => LawyerInquiry::where('status', 'completed')->count(),
            'total_contracts' => Contract::count(),
            'active_contracts' => Contract::where('status', 'active')->count(),
            'pending_contracts' => Contract::whereIn('status', ['pending_tenant', 'revision_requested'])->count(),
            'total_rent_collected' => (float) RentPayment::where('status', 'paid')->sum('amount'),
            'under_review_payments' => RentPayment::where('status', 'under_review')->count(),
            'overdue_payments' => RentPayment::where('status', 'overdue')->count(),
            'total_reminders_dispatched' => ReminderLog::count(),
        ];

        return Inertia::render('Admin/Transactions/Index', [
            'viewings' => $viewings,
            'inquiries' => $inquiries,
            'contracts' => $contracts,
            'rentPayments' => $rentPayments,
            'reminderLogs' => $reminderLogs,
            'metrics' => $metrics,
        ]);
    }
}
