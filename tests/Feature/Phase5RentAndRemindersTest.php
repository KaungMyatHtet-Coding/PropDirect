<?php

namespace Tests\Feature;

use App\Models\AppNotification;
use App\Models\Contract;
use App\Models\ContractVersion;
use App\Models\Property;
use App\Models\ReminderLog;
use App\Models\RentPayment;
use App\Models\User;
use App\Services\RentManagementService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase5RentAndRemindersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true, 'result' => ['message_id' => 12345]], 200),
        ]);
    }

    private function createCompleteUser(array $attributes = []): User
    {
        return User::factory()->create(array_merge([
            'phone' => '09' . rand(100000000, 999999999),
            'telegram_chat_id' => (string) rand(100000000, 999999999),
            'avatar' => 'avatars/test.png',
            'occupation' => 'Software Engineer',
            'current_address' => 'No. 1, Main Road, Yangon',
            'is_profile_complete' => true,
        ], $attributes));
    }

    private function createProperty(User $owner, array $attributes = []): Property
    {
        return Property::create(array_merge([
            'owner_id' => $owner->id,
            'title' => 'Test Sanchaung Apartment',
            'slug' => 'test-sanchaung-apartment-' . uniqid(),
            'description' => 'A cozy apartment in Sanchaung with generator',
            'listing_type' => 'rent',
            'property_type' => 'apartment',
            'price' => 450000,
            'security_deposit' => 450000,
            'township' => 'Sanchaung',
            'city' => 'Yangon',
            'address' => 'Padonmar Street, Sanchaung',
            'width_ft' => 15,
            'length_ft' => 60,
            'area_sqft' => 900,
            'bedrooms' => 2,
            'bathrooms' => 1,
            'floor_level' => '2nd',
            'status' => 'available',
            'house_rules' => ['no_sublease', 'no_pets'],
            'min_contract_months' => 6,
            'advance_payment_months' => 1,
        ], $attributes));
    }

    private function createActiveContract(User $owner, User $tenant, Property $property): Contract
    {
        $startDate = Carbon::now()->startOfMonth();
        $endDate = $startDate->copy()->addMonths(6)->subDay();

        $contract = Contract::create([
            'contract_code' => 'CNT-2026-TEST-' . rand(100, 999),
            'property_id' => $property->id,
            'owner_id' => $owner->id,
            'tenant_id' => $tenant->id,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'monthly_rent' => 450000.00,
            'deposit_amount' => 450000.00,
            'rent_due_day' => 5,
            'current_version' => 1,
            'owner_signed_at' => Carbon::now()->subDays(2),
            'tenant_signed_at' => Carbon::now()->subDays(1),
            'activated_at' => Carbon::now()->subDays(1),
            'status' => 'active',
        ]);

        ContractVersion::create([
            'contract_id' => $contract->id,
            'version_number' => 1,
            'monthly_rent' => 450000.00,
            'deposit_amount' => 450000.00,
            'advance_payment_months' => 1,
            'rent_due_day' => 5,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'terms_and_conditions' => 'Standard terms',
            'change_summary' => 'Initial version',
            'created_by' => $owner->id,
        ]);

        RentManagementService::generateScheduleForContract($contract);

        return $contract;
    }

    public function test_activating_contract_generates_monthly_rent_payment_schedule(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);

        $contract = $this->createActiveContract($owner, $tenant, $property);

        // 6 months between start_date and end_date
        $payments = RentPayment::where('contract_id', $contract->id)->get();
        $this->assertCount(6, $payments);

        $firstPayment = $payments->first();
        $this->assertEquals(450000.00, (float) $firstPayment->amount);
        $this->assertEquals('pending', $firstPayment->status);
        $this->assertFalse((bool) $firstPayment->reminder_sent);
        $this->assertEquals(5, Carbon::parse($firstPayment->due_date)->day);
    }

    public function test_tenant_can_view_my_rent_page_with_active_contract_and_schedule(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $this->createActiveContract($owner, $tenant, $property);

        $response = $this->actingAs($tenant)->get(route('my-rent.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Rent/TenantIndex')
            ->has('contracts')
            ->has('payments')
            ->has('metrics')
        );
    }

    public function test_tenant_can_upload_payment_proof_and_status_changes_to_under_review(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payment = RentPayment::where('contract_id', $contract->id)->first();

        $proofFile = UploadedFile::fake()->image('kbzpay_slip.png');

        $response = $this->actingAs($tenant)->post(route('rent-payments.upload-proof', $payment->id), [
            'payment_method' => 'kbzpay',
            'transaction_reference' => 'KBZ998877',
            'payment_proof_image' => $proofFile,
            'tenant_note' => 'Paid via KBZPay QR code.',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $payment->refresh();
        $this->assertEquals('under_review', $payment->status);
        $this->assertEquals('kbzpay', $payment->payment_method);
        $this->assertEquals('KBZ998877', $payment->transaction_reference);
        $this->assertEquals('Paid via KBZPay QR code.', $payment->tenant_note);
        $this->assertNotNull($payment->payment_proof_image);
        Storage::disk('public')->assertExists($payment->payment_proof_image);

        // Verify notification sent to owner
        $this->assertDatabaseHas('app_notifications', [
            'user_id' => $owner->id,
            'type' => 'rent_proof_uploaded',
        ]);
    }

    public function test_unauthorized_user_cannot_upload_payment_proof_for_others_contract(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $stranger = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payment = RentPayment::where('contract_id', $contract->id)->first();
        $proofFile = UploadedFile::fake()->image('fake_slip.png');

        $response = $this->actingAs($stranger)->post(route('rent-payments.upload-proof', $payment->id), [
            'payment_method' => 'wavepay',
            'transaction_reference' => 'WAVE123',
            'payment_proof_image' => $proofFile,
        ]);

        $response->assertStatus(403);
    }

    public function test_owner_can_view_rent_management_hub_with_kpis(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $this->createActiveContract($owner, $tenant, $property);

        $response = $this->actingAs($owner)->get(route('owner.rent-payments.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Owner/Rent/Index')
            ->has('metrics')
            ->has('payments')
            ->has('contracts')
            ->has('recentReminderLogs')
        );
    }

    public function test_owner_can_approve_payment_proof_and_receipt_is_issued(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payment = RentPayment::where('contract_id', $contract->id)->first();
        $payment->update([
            'status' => 'under_review',
            'payment_method' => 'wavepay',
            'transaction_reference' => 'WAVE-554433',
            'payment_proof_image' => 'payment_proofs/dummy_slip.png',
        ]);

        $response = $this->actingAs($owner)->post(route('owner.rent-payments.approve', $payment->id), [
            'owner_remark' => 'Payment received in full. Thank you!',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $payment->refresh();
        $this->assertEquals('paid', $payment->status);
        $this->assertNotNull($payment->paid_at);
        $this->assertNotNull($payment->receipt_number);
        $this->assertStringStartsWith('RCP-', $payment->receipt_number);
        $this->assertEquals($owner->id, $payment->verified_by);
        $this->assertEquals('Payment received in full. Thank you!', $payment->owner_remark);

        // Verify notification sent to tenant
        $this->assertDatabaseHas('app_notifications', [
            'user_id' => $tenant->id,
            'type' => 'rent_receipt_issued',
        ]);
    }

    public function test_owner_can_reject_payment_proof_with_remark(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payment = RentPayment::where('contract_id', $contract->id)->first();
        $payment->update([
            'status' => 'under_review',
            'payment_method' => 'kbzpay',
            'transaction_reference' => 'FAKE-TX',
        ]);

        $response = $this->actingAs($owner)->post(route('owner.rent-payments.reject', $payment->id), [
            'owner_remark' => 'Transaction ID not found in KBZPay statement. Please check and re-upload.',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $payment->refresh();
        $this->assertEquals('rejected', $payment->status);
        $this->assertEquals('Transaction ID not found in KBZPay statement. Please check and re-upload.', $payment->owner_remark);

        // Verify notification sent to tenant
        $this->assertDatabaseHas('app_notifications', [
            'user_id' => $tenant->id,
            'type' => 'rent_proof_rejected',
        ]);
    }

    public function test_automated_reminder_scan_flags_overdue_and_upcoming_rent(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payments = RentPayment::where('contract_id', $contract->id)->get();

        // Set payment 1 to overdue (due 3 days ago)
        $pastPayment = $payments[0];
        $pastPayment->update([
            'due_date' => Carbon::now()->subDays(3)->toDateString(),
            'status' => 'pending',
            'reminder_sent' => false,
        ]);

        // Set payment 2 to upcoming (due in 3 days)
        $upcomingPayment = $payments[1];
        $upcomingPayment->update([
            'due_date' => Carbon::now()->addDays(3)->toDateString(),
            'status' => 'pending',
            'reminder_sent' => false,
        ]);

        // Run the automated reminders scan
        $result = RentManagementService::runAutomatedReminders();

        $pastPayment->refresh();
        $this->assertEquals('overdue', $pastPayment->status);

        $upcomingPayment->refresh();
        $this->assertTrue((bool) $upcomingPayment->reminder_sent);

        // Assert reminder logs exist
        $this->assertDatabaseHas('reminder_logs', [
            'contract_id' => $contract->id,
            'rent_payment_id' => $pastPayment->id,
            'reminder_type' => 'rent_overdue',
        ]);

        $this->assertDatabaseHas('reminder_logs', [
            'contract_id' => $contract->id,
            'rent_payment_id' => $upcomingPayment->id,
            'reminder_type' => 'rent_upcoming',
        ]);
    }

    public function test_artisan_command_sends_property_reminders(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $pastPayment = RentPayment::where('contract_id', $contract->id)->first();
        $pastPayment->update([
            'due_date' => Carbon::now()->subDays(2)->toDateString(),
            'status' => 'pending',
        ]);

        $exitCode = Artisan::call('propdirect:send-reminders');
        $this->assertEquals(0, $exitCode);

        $pastPayment->refresh();
        $this->assertEquals('overdue', $pastPayment->status);
    }

    public function test_owner_can_trigger_reminder_scan_from_ui(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $this->createActiveContract($owner, $tenant, $property);

        $response = $this->actingAs($owner)->post(route('owner.rent-payments.trigger-reminders'));

        $response->assertRedirect();
        $response->assertSessionHas('success');
    }

    public function test_admin_separation_of_duties_for_rent_and_reminders(): void
    {
        $admin = $this->createCompleteUser(['role' => 'admin']);
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $tenant = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);
        $contract = $this->createActiveContract($owner, $tenant, $property);

        $payment = RentPayment::where('contract_id', $contract->id)->first();

        // 1. Admin can access platform transaction audit page and view rent ledger data (with secondary password verified)
        $response = $this->actingAs($admin)
            ->withSession(['admin_secondary_verified' => true])
            ->get(route('admin.transactions.index'));
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Transactions/Index')
            ->has('rentPayments')
            ->has('reminderLogs')
            ->has('metrics')
        );

        // 2. Admin cannot access owner rent hub
        $ownerHubResponse = $this->actingAs($admin)->get(route('owner.rent-payments.index'));
        $ownerHubResponse->assertRedirect(route('dashboard'));

        // 3. Admin cannot approve rent payments
        $approveResponse = $this->actingAs($admin)->post(route('owner.rent-payments.approve', $payment->id), [
            'owner_remark' => 'Admin attempt',
        ]);
        $approveResponse->assertRedirect(route('dashboard'));
    }
}
