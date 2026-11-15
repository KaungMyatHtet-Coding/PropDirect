<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add telegram_chat_id to users if missing
        if (Schema::hasTable('users') && ! Schema::hasColumn('users', 'telegram_chat_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('telegram_chat_id')->nullable()->after('phone');
            });
        }

        // 2. Enhance rent_payments table
        Schema::table('rent_payments', function (Blueprint $table) {
            $table->string('status', 30)->default('pending')->change();
            $table->string('payment_method', 50)->nullable()->after('amount');
            $table->string('transaction_reference', 100)->nullable()->after('payment_method');
            $table->string('payment_proof_image')->nullable()->after('transaction_reference');
            $table->text('tenant_note')->nullable()->after('payment_proof_image');
            $table->text('owner_remark')->nullable()->after('tenant_note');
            $table->string('receipt_number', 50)->unique()->nullable()->after('owner_remark');
            $table->foreignId('verified_by')->nullable()->after('receipt_number')->constrained('users')->nullOnDelete();
        });

        // 3. Create reminder_logs table
        Schema::create('reminder_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained('contracts')->cascadeOnDelete();
            $table->foreignId('rent_payment_id')->nullable()->constrained('rent_payments')->cascadeOnDelete();
            $table->foreignId('recipient_id')->constrained('users')->cascadeOnDelete();
            $table->string('reminder_type', 50); // rent_upcoming, rent_overdue, contract_expiring_30d, etc.
            $table->string('channel', 30)->default('in_app'); // in_app, telegram, both
            $table->text('message_payload');
            $table->string('telegram_status', 50)->default('simulated_local'); // sent, simulated_local, failed
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reminder_logs');

        Schema::table('rent_payments', function (Blueprint $table) {
            $table->dropForeign(['verified_by']);
            $table->dropColumn([
                'payment_method',
                'transaction_reference',
                'payment_proof_image',
                'tenant_note',
                'owner_remark',
                'receipt_number',
                'verified_by',
            ]);
            $table->enum('status', ['pending', 'paid', 'overdue'])->default('pending')->change();
        });

        if (Schema::hasColumn('users', 'telegram_chat_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('telegram_chat_id');
            });
        }
    }
};
