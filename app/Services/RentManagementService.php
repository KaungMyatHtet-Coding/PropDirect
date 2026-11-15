<?php

namespace App\Services;

use App\Models\AppNotification;
use App\Models\Contract;
use App\Models\ReminderLog;
use App\Models\RentPayment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RentManagementService
{
    /**
     * Generate monthly rent payment schedule for a contract.
     */
    public static function generateScheduleForContract(Contract $contract): int
    {
        if (! $contract->start_date || ! $contract->end_date) {
            return 0;
        }

        $startDate = Carbon::parse($contract->start_date)->startOfDay();
        $endDate = Carbon::parse($contract->end_date)->startOfDay();
        $rentDueDay = (int) ($contract->rent_due_day ?: 5);
        $monthlyRent = (float) $contract->monthly_rent;

        $currentCursor = $startDate->copy()->startOfMonth();
        $endCursor = $endDate->copy()->startOfMonth();
        $createdCount = 0;

        while ($currentCursor->lte($endCursor)) {
            $billingMonth = $currentCursor->format('Y-m');

            // Calculate due date in this billing month
            $daysInMonth = $currentCursor->daysInMonth;
            $day = min($rentDueDay, $daysInMonth);
            $dueDate = $currentCursor->copy()->day($day)->toDateString();

            // Status: if past due already and contract is active, can be overdue or pending
            $existing = RentPayment::where('contract_id', $contract->id)
                ->where('billing_month', $billingMonth)
                ->first();

            if (! $existing) {
                RentPayment::create([
                    'contract_id' => $contract->id,
                    'billing_month' => $billingMonth,
                    'due_date' => $dueDate,
                    'amount' => $monthlyRent,
                    'status' => 'pending',
                    'reminder_sent' => false,
                ]);
                $createdCount++;
            }

            $currentCursor->addMonth();
        }

        return $createdCount;
    }

    /**
     * Run automated multi-channel reminder scan across all active contracts and rent payments.
     */
    public static function runAutomatedReminders(?User $triggeredBy = null): array
    {
        $today = Carbon::today();
        $overdueCount = 0;
        $upcomingCount = 0;
        $expiringCount = 0;
        $totalDispatched = 0;

        $activeContracts = Contract::with(['owner', 'tenant', 'property'])
            ->where('status', 'active')
            ->get();

        foreach ($activeContracts as $contract) {
            $owner = $contract->owner;
            $tenant = $contract->tenant;
            $propTitle = $contract->property?->title ?: 'PropDirect Leased Unit';

            // ==============================================================
            // 1. Contract Expiry Check (Expiring within 30 days)
            // ==============================================================
            if ($contract->end_date) {
                $endDate = Carbon::parse($contract->end_date)->startOfDay();
                $daysRemaining = $today->diffInDays($endDate, false);

                if ($daysRemaining >= 0 && $daysRemaining <= 30) {
                    $tier = $daysRemaining <= 7
                        ? 'contract_expiring_7d'
                        : ($daysRemaining <= 15 ? 'contract_expiring_15d' : 'contract_expiring_30d');

                    // Check if this tier reminder was already logged for this contract in the last 6 days
                    $alreadyLogged = ReminderLog::where('contract_id', $contract->id)
                        ->where('reminder_type', $tier)
                        ->where('created_at', '>=', now()->subDays(6))
                        ->exists();

                    if (! $alreadyLogged) {
                        $messagePayload = "⏳ [PropDirect Contract Expiry Notice]\n"
                            . "Lease agreement {$contract->contract_code} for '{$propTitle}' will expire in {$daysRemaining} day(s) on {$contract->end_date}.\n\n"
                            . "အိမ်ငှားစာချုပ် သက်တမ်းကုန်ဆုံးရန် {$daysRemaining} ရက်သာ ကျန်ရှိပါတော့သည်။ သက်တမ်းတိုးလိုပါက PropDirect ပလက်ဖောင်းတွင် ဆက်လက်ဆောင်ရွက်နိုင်ပါသည်။";

                        // Notify Tenant
                        if ($tenant) {
                            self::dispatchReminder(
                                $contract,
                                null,
                                $tenant,
                                $tier,
                                $messagePayload,
                                "Contract Expiry Warning ({$daysRemaining} Days Left)",
                                route('contracts.show', $contract->id)
                            );
                            $totalDispatched++;
                        }

                        // Notify Owner
                        if ($owner) {
                            self::dispatchReminder(
                                $contract,
                                null,
                                $owner,
                                $tier,
                                $messagePayload,
                                "Tenant Lease Expiring in {$daysRemaining} Days ({$contract->contract_code})",
                                route('contracts.show', $contract->id)
                            );
                            $totalDispatched++;
                        }

                        $expiringCount++;
                    }
                }
            }

            // ==============================================================
            // 2. Rent Payments: Overdue & Upcoming Checks
            // ==============================================================
            $payments = $contract->rentPayments()
                ->whereIn('status', ['pending', 'overdue'])
                ->get();

            foreach ($payments as $payment) {
                $dueDate = Carbon::parse($payment->due_date)->startOfDay();
                $formattedAmount = number_format($payment->amount);

                // 2.1 Overdue Rent Check (due_date < today)
                if ($dueDate->lt($today)) {
                    if ($payment->status !== 'overdue') {
                        $payment->status = 'overdue';
                        $payment->save();
                    }

                    // Check if overdue reminder was dispatched today
                    $alreadySentToday = ReminderLog::where('rent_payment_id', $payment->id)
                        ->where('reminder_type', 'rent_overdue')
                        ->where('created_at', '>=', now()->subHours(20))
                        ->exists();

                    if (! $alreadySentToday) {
                        $overduePayload = "⚠️ [PropDirect Overdue Rent Alert]\n"
                            . "Rent of {$formattedAmount} MMK for month {$payment->billing_month} on '{$propTitle}' was due on {$payment->due_date}.\n"
                            . "Please upload payment proof (KBZPay/WavePay) on PropDirect as soon as possible.\n\n"
                            . "{$payment->billing_month} လအတွက် အိမ်လခ {$formattedAmount} ကျပ် ပေးသွင်းရန် ရက်ကျော်လွန်နေပါသည်။ KBZPay သို့မဟုတ် WavePay ဖြင့် ပေးသွင်းပြီး အထောက်အထား ချက်ချင်း တင်ပေးပါရန် အကြောင်းကြားအပ်ပါသည်။";

                        if ($tenant) {
                            self::dispatchReminder(
                                $contract,
                                $payment,
                                $tenant,
                                'rent_overdue',
                                $overduePayload,
                                "Overdue Rent Notice: {$formattedAmount} MMK for {$payment->billing_month}",
                                route('my-rent.index')
                            );
                            $totalDispatched++;
                        }

                        if ($owner) {
                            self::dispatchReminder(
                                $contract,
                                $payment,
                                $owner,
                                'rent_overdue',
                                "Tenant has an overdue bill of {$formattedAmount} MMK for {$payment->billing_month} on '{$propTitle}'. Reminder sent.",
                                "Tenant Overdue Rent Alert ({$propTitle})",
                                route('owner.rent-payments.index')
                            );
                            $totalDispatched++;
                        }

                        $overdueCount++;
                    }
                }
                // 2.2 Upcoming Rent Check (due within next 7 days, due_date >= today && <= today + 7 days)
                elseif ($dueDate->gte($today) && $dueDate->lte($today->copy()->addDays(7))) {
                    if (! $payment->reminder_sent) {
                        $daysToDue = $today->diffInDays($dueDate, false);
                        $upcomingPayload = "🔔 [PropDirect Rent Due Reminder]\n"
                            . "Monthly rent of {$formattedAmount} MMK for {$payment->billing_month} is due on {$payment->due_date} ({$daysToDue} day(s) away).\n\n"
                            . "{$payment->billing_month} လအတွက် အိမ်လခ {$formattedAmount} ကျပ် ပေးသွင်းရန် သတ်မှတ်ရက် ({$payment->due_date}) ရောက်ရှိတော့မည် ဖြစ်ပါသည်။";

                        if ($tenant) {
                            self::dispatchReminder(
                                $contract,
                                $payment,
                                $tenant,
                                'rent_upcoming',
                                $upcomingPayload,
                                "Upcoming Rent Reminder: {$formattedAmount} MMK Due {$payment->due_date}",
                                route('my-rent.index')
                            );
                            $totalDispatched++;
                        }

                        $payment->reminder_sent = true;
                        $payment->save();
                        $upcomingCount++;
                    }
                }
            }
        }

        return [
            'overdue_count' => $overdueCount,
            'upcoming_count' => $upcomingCount,
            'expiring_count' => $expiringCount,
            'total_dispatched' => $totalDispatched,
            'scanned_contracts' => $activeContracts->count(),
            'timestamp' => now()->toDateTimeString(),
        ];
    }

    /**
     * Dispatch reminder via In-App Notification and Telegram (live or simulated).
     */
    private static function dispatchReminder(
        Contract $contract,
        ?RentPayment $payment,
        User $recipient,
        string $reminderType,
        string $messagePayload,
        string $notificationTitle,
        string $actionUrl
    ): ReminderLog {
        // 1. Create In-App Notification
        AppNotification::create([
            'user_id' => $recipient->id,
            'title' => $notificationTitle,
            'message' => $messagePayload,
            'type' => $reminderType,
            'action_url' => $actionUrl,
        ]);

        // 2. Determine Telegram Channel delivery or local simulation
        $channel = 'in_app';
        $telegramStatus = 'simulated_local';
        $botToken = config('services.telegram.bot_token') ?: env('TELEGRAM_BOT_TOKEN');

        if (! empty($recipient->telegram_chat_id)) {
            $channel = 'both';
            if (! empty($botToken)) {
                try {
                    $response = Http::timeout(3)->post("https://api.telegram.org/bot{$botToken}/sendMessage", [
                        'chat_id' => $recipient->telegram_chat_id,
                        'text' => $messagePayload,
                    ]);
                    $telegramStatus = $response->successful() ? 'sent' : 'failed';
                } catch (\Throwable $e) {
                    Log::warning('Telegram delivery failed: ' . $e->getMessage());
                    $telegramStatus = 'failed';
                }
            } else {
                $telegramStatus = 'simulated_local';
            }
        }

        // 3. Create persistent ReminderLog for audit and on-screen demonstration
        return ReminderLog::create([
            'contract_id' => $contract->id,
            'rent_payment_id' => $payment?->id,
            'recipient_id' => $recipient->id,
            'reminder_type' => $reminderType,
            'channel' => $channel,
            'message_payload' => $messagePayload,
            'telegram_status' => $telegramStatus,
        ]);
    }
}
