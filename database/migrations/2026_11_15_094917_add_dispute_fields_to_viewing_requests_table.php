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
        Schema::table('viewing_requests', function (Blueprint $table) {
            $table->boolean('is_disputed')->default(false)->after('contact_unlocked');
            $table->text('dispute_reason')->nullable()->after('is_disputed');
            $table->foreignId('disputed_by')->nullable()->after('dispute_reason')->constrained('users')->nullOnDelete();
            $table->timestamp('disputed_at')->nullable()->after('disputed_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('viewing_requests', function (Blueprint $table) {
            $table->dropForeign(['disputed_by']);
            $table->dropColumn(['is_disputed', 'dispute_reason', 'disputed_by', 'disputed_at']);
        });
    }
};
