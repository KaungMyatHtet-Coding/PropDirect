<?php

namespace App\Console\Commands;

use App\Services\RentManagementService;
use Illuminate\Console\Command;

class SendPropertyRemindersCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'propdirect:send-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Scan active lease contracts and dispatch automated Telegram and In-App rent due, overdue, and expiry reminders.';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Starting automated property reminder engine...');

        $stats = RentManagementService::runAutomatedReminders();

        $this->table(
            ['Metric', 'Count'],
            [
                ['Active Contracts Scanned', $stats['scanned_contracts']],
                ['Overdue Rent Alerts Dispatched', $stats['overdue_count']],
                ['Upcoming Rent Reminders Dispatched', $stats['upcoming_count']],
                ['Expiring Contracts (<30d) Reminders', $stats['expiring_count']],
                ['Total Reminders Dispatched', $stats['total_dispatched']],
                ['Run Completed At', $stats['timestamp']],
            ]
        );

        $this->info('Automated reminder processing complete!');

        return Command::SUCCESS;
    }
}
