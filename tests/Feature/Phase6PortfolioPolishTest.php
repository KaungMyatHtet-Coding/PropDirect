<?php

namespace Tests\Feature;

use App\Models\AppNotification;
use App\Models\Contract;
use App\Models\ContractVersion;
use App\Models\LawyerInquiry;
use App\Models\LawyerProfile;
use App\Models\Property;
use App\Models\RentPayment;
use App\Models\User;
use App\Models\ViewingMessage;
use App\Models\ViewingRequest;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Phase6PortfolioPolishTest extends TestCase
{
    use RefreshDatabase;

    private function createCompleteUser(array $attributes = []): User
    {
        return User::factory()->create(array_merge([
            'phone' => '09' . rand(100000000, 999999999),
            'telegram_chat_id' => (string) rand(100000000, 999999999),
            'avatar' => 'avatars/test.png',
            'occupation' => 'Professional',
            'current_address' => 'No. 1, Main Road, Yangon',
            'is_profile_complete' => true,
        ], $attributes));
    }

    private function createProperty(User $owner, array $attributes = []): Property
    {
        return Property::create(array_merge([
            'owner_id' => $owner->id,
            'title' => 'Test Sanchaung Apartment',
            'slug' => 'test-sanchaung-apt-' . uniqid(),
            'description' => 'Clean spacious unit in Sanchaung',
            'price' => 850000,
            'listing_type' => 'rent',
            'property_type' => 'apartment',
            'township' => 'Sanchaung',
            'address' => 'Bagayar Road, Sanchaung',
            'bedrooms' => 2,
            'bathrooms' => 1,
            'area_sqft' => 900,
            'images' => ['properties/sample.jpg'],
            'status' => 'available',
        ], $attributes));
    }

    public function test_admin_cannot_view_p2p_messages_when_conversation_is_undisputed(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $admin = $this->createCompleteUser(['role' => 'admin']);
        $property = $this->createProperty($owner);

        $viewing = ViewingRequest::create([
            'property_id' => $property->id,
            'seeker_id' => $seeker->id,
            'owner_id' => $owner->id,
            'preferred_date' => Carbon::tomorrow()->toDateString(),
            'preferred_time' => '14:00',
            'status' => 'accepted',
            'is_disputed' => false,
        ]);

        ViewingMessage::create([
            'viewing_request_id' => $viewing->id,
            'sender_id' => $seeker->id,
            'message' => 'Mingalarbar, is parking available for this apartment?',
        ]);

        // When admin views viewing request without dispute, messages must be shielded
        $response = $this->actingAs($admin)
            ->withSession(['admin_secondary_verified' => true])
            ->get(route('viewing.show', $viewing->id));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Viewings/Show')
            ->where('isPrivacyShielded', true)
            ->has('viewing.messages', 0)
        );
    }

    public function test_seeker_or_owner_can_report_dispute_unlocking_admin_transcript(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $admin = $this->createCompleteUser(['role' => 'admin']);
        $property = $this->createProperty($owner);

        $viewing = ViewingRequest::create([
            'property_id' => $property->id,
            'seeker_id' => $seeker->id,
            'owner_id' => $owner->id,
            'preferred_date' => Carbon::tomorrow()->toDateString(),
            'preferred_time' => '14:00',
            'status' => 'accepted',
            'is_disputed' => false,
        ]);

        ViewingMessage::create([
            'viewing_request_id' => $viewing->id,
            'sender_id' => $owner->id,
            'message' => 'Please transfer deposit directly to personal account before viewing.',
        ]);

        // Seeker reports a dispute
        $response = $this->actingAs($seeker)->post(route('viewing.dispute', $viewing->id), [
            'dispute_reason' => 'Owner asks for offline advance fee before physical viewing.',
        ]);

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('viewing_requests', [
            'id' => $viewing->id,
            'is_disputed' => true,
            'disputed_by' => $seeker->id,
        ]);

        // Verify Admin notification was generated
        $this->assertDatabaseHas('app_notifications', [
            'user_id' => $admin->id,
            'type' => 'viewing_dispute',
        ]);

        // Admin now views the conversation and privacy shield is lifted
        $adminResponse = $this->actingAs($admin)
            ->withSession(['admin_secondary_verified' => true])
            ->get(route('viewing.show', $viewing->id));

        $adminResponse->assertStatus(200);
        $adminResponse->assertInertia(fn (Assert $page) => $page
            ->component('Viewings/Show')
            ->where('isPrivacyShielded', false)
            ->has('viewing.messages', 1)
            ->where('viewing.is_disputed', true)
        );
    }

    public function test_third_party_user_cannot_report_dispute(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $otherUser = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);

        $viewing = ViewingRequest::create([
            'property_id' => $property->id,
            'seeker_id' => $seeker->id,
            'owner_id' => $owner->id,
            'preferred_date' => Carbon::tomorrow()->toDateString(),
            'preferred_time' => '14:00',
            'status' => 'accepted',
            'is_disputed' => false,
        ]);

        $response = $this->actingAs($otherUser)->post(route('viewing.dispute', $viewing->id), [
            'dispute_reason' => 'Unauthorized interference attempt',
        ]);

        $response->assertStatus(403);
    }

    public function test_seeker_sees_active_contract_and_billing_ledger_on_my_rent(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $property = $this->createProperty($owner);

        $contract = Contract::create([
            'contract_code' => 'CNT-2026-TEST',
            'property_id' => $property->id,
            'owner_id' => $owner->id,
            'tenant_id' => $seeker->id,
            'monthly_rent' => 850000,
            'deposit_amount' => 1700000,
            'start_date' => Carbon::now()->startOfMonth()->toDateString(),
            'end_date' => Carbon::now()->addMonths(6)->endOfMonth()->toDateString(),
            'rent_due_day' => 5,
            'status' => 'active',
            'owner_signed_at' => now(),
            'tenant_signed_at' => now(),
        ]);

        RentPayment::create([
            'contract_id' => $contract->id,
            'billing_month' => Carbon::now()->format('F Y'),
            'amount' => 850000,
            'due_date' => Carbon::now()->startOfMonth()->addDays(4)->toDateString(),
            'status' => 'under_review',
        ]);

        $response = $this->actingAs($seeker)->get(route('my-rent.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Rent/TenantIndex')
            ->has('contracts', 1)
            ->has('payments', 1)
            ->where('contracts.0.contract_code', 'CNT-2026-TEST')
        );
    }

    public function test_demo_role_switcher_switches_session_seamlessly(): void
    {
        $admin = $this->createCompleteUser(['email' => 'admin@propdirect.com', 'role' => 'admin']);
        $owner = $this->createCompleteUser(['email' => 'owner@propdirect.com', 'role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['email' => 'seeker@propdirect.com', 'role' => 'seeker']);
        $lawyer = $this->createCompleteUser(['email' => 'lawyer1@propdirect.com', 'role' => 'lawyer']);

        // Switch to admin
        $response = $this->post(route('demo.switch-role'), ['role' => 'admin']);
        $response->assertRedirect(route('dashboard'));
        $this->assertEquals($admin->id, auth()->id());
        $this->assertTrue(session('admin_secondary_verified'));

        // Switch to owner
        $response = $this->post(route('demo.switch-role'), ['role' => 'owner']);
        $response->assertRedirect(route('dashboard'));
        $this->assertEquals($owner->id, auth()->id());

        // Switch to seeker
        $response = $this->post(route('demo.switch-role'), ['role' => 'seeker']);
        $response->assertRedirect(route('dashboard'));
        $this->assertEquals($seeker->id, auth()->id());

        // Switch to lawyer
        $response = $this->post(route('demo.switch-role'), ['role' => 'lawyer']);
        $response->assertRedirect(route('dashboard'));
        $this->assertEquals($lawyer->id, auth()->id());

        // Switch with redirect_to
        $redirectResponse = $this->post(route('demo.switch-role'), [
            'role' => 'owner',
            'redirect_to' => '/owner/properties',
        ]);
        $redirectResponse->assertRedirect('/owner/properties');
    }

    public function test_role_specific_dashboards_render_for_all_user_types(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $lawyer = $this->createCompleteUser(['role' => 'lawyer']);
        $admin = $this->createCompleteUser(['role' => 'admin']);

        LawyerProfile::create([
            'user_id' => $lawyer->id,
            'license_number' => 'ADV-TEST-1234',
            'lawyer_type' => 'advocate',
            'degree' => 'LL.B',
            'experience_years' => 8,
            'specialization' => 'Property Title Verification',
            'bio' => 'Experienced title verification advocate',
            'license_card_image' => 'lawyers/licenses/sample.jpg',
            'consultation_fee' => 50000,
            'contract_fee' => 100000,
            'office_township' => 'Kyauktada',
            'status' => 'approved',
        ]);

        // Owner Dashboard
        $ownerResponse = $this->actingAs($owner)->get(route('dashboard'));
        $ownerResponse->assertStatus(200);
        $ownerResponse->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('role', 'owner')
            ->has('ownerMetrics')
        );

        // Seeker Dashboard
        $seekerResponse = $this->actingAs($seeker)->get(route('dashboard'));
        $seekerResponse->assertStatus(200);
        $seekerResponse->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('role', 'seeker')
            ->has('seekerMetrics')
        );

        // Lawyer Dashboard
        $lawyerResponse = $this->actingAs($lawyer)->get(route('dashboard'));
        $lawyerResponse->assertStatus(200);
        $lawyerResponse->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('role', 'lawyer')
            ->has('lawyerMetrics')
        );

        // Admin Dashboard
        $adminResponse = $this->actingAs($admin)
            ->withSession(['admin_secondary_verified' => true])
            ->get(route('dashboard'));
        $adminResponse->assertStatus(200);
        $adminResponse->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('role', 'admin')
            ->has('adminMetrics')
        );
    }

    public function test_admin_transactions_audit_page_surfaces_dispute_status(): void
    {
        $owner = $this->createCompleteUser(['role' => 'owner', 'is_verified_owner' => true]);
        $seeker = $this->createCompleteUser(['role' => 'seeker']);
        $admin = $this->createCompleteUser(['role' => 'admin']);
        $property = $this->createProperty($owner);

        ViewingRequest::create([
            'property_id' => $property->id,
            'seeker_id' => $seeker->id,
            'owner_id' => $owner->id,
            'preferred_date' => Carbon::tomorrow()->toDateString(),
            'preferred_time' => '14:00',
            'status' => 'accepted',
            'is_disputed' => true,
            'dispute_reason' => 'Tenant reported misleading unit condition.',
            'disputed_by' => $seeker->id,
            'disputed_at' => now(),
        ]);

        $response = $this->actingAs($admin)
            ->withSession(['admin_secondary_verified' => true])
            ->get(route('admin.transactions.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Transactions/Index')
            ->has('viewings.data', 1)
            ->where('viewings.data.0.is_disputed', true)
        );
    }
}
