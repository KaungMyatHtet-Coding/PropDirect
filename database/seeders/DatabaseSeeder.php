<?php

namespace Database\Seeders;

use App\Models\AppNotification;
use App\Models\Contract;
use App\Models\ContractVersion;
use App\Models\LawyerInquiry;
use App\Models\LawyerProfile;
use App\Models\OwnerVerification;
use App\Models\Property;
use App\Models\ReminderLog;
use App\Models\RentPayment;
use App\Models\SearchLog;
use App\Models\User;
use App\Models\ViewingMessage;
use App\Models\ViewingRequest;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Ensure storage directories exist
        Storage::disk('public')->makeDirectory('avatars');
        Storage::disk('public')->makeDirectory('lawyers/licenses');
        Storage::disk('public')->makeDirectory('properties');
        Storage::disk('public')->makeDirectory('verifications/nrc');
        Storage::disk('public')->makeDirectory('verifications/utility_bills');
        Storage::disk('public')->makeDirectory('payment_proofs');

        // Helper to generate a placeholder PNG image
        $createDummyImage = function (string $relativePath, string $title, string $subtitle, string $badge = 'PROPDIRECT VERIFIED', string $bgColorHex = '#1e293b', int $width = 700, int $height = 440) {
            $fullPath = Storage::disk('public')->path($relativePath);
            if (! file_exists($fullPath)) {
                $image = imagecreatetruecolor($width, $height);

                // Convert hex to rgb
                $hex = ltrim($bgColorHex, '#');
                $r = hexdec(substr($hex, 0, 2));
                $g = hexdec(substr($hex, 2, 2));
                $b = hexdec(substr($hex, 4, 2));

                $bg = imagecolorallocate($image, $r, $g, $b);
                $white = imagecolorallocate($image, 255, 255, 255);
                $emerald = imagecolorallocate($image, 16, 185, 129);
                $slate = imagecolorallocate($image, 148, 163, 184);
                $border = imagecolorallocate($image, 51, 65, 85);

                imagefilledrectangle($image, 0, 0, $width, $height, $bg);
                imagerectangle($image, 10, 10, $width - 10, $height - 10, $border);

                // Add header banner
                imagefilledrectangle($image, 10, 10, $width - 10, 50, $border);
                imagestring($image, 4, 25, 20, $badge, $emerald);

                // Title and subtitle
                imagestring($image, 5, 30, 90, substr($title, 0, 48), $white);
                imagestring($image, 4, 30, 130, substr($subtitle, 0, 60), $slate);
                imagestring($image, 3, 30, 180, "PROPDIRECT DIRECT P2P REAL ESTATE PLATFORM", $white);
                imagestring($image, 3, 30, 210, "Generated: " . date('Y-m-d H:i:s'), $slate);
                imagestring($image, 3, 30, 240, "Official Authenticated Portfolio Record", $emerald);
                imagestring($image, 2, 30, $height - 40, "PropDirect Trust & Safety - Direct P2P No Brokerage Commission", $slate);

                imagepng($image, $fullPath);
                imagedestroy($image);
            }
        };

        // Create sample KYC verification images
        $createDummyImage(
            'verifications/nrc/dummy_nrc_seeker.png',
            'NRC CARD (FRONT) - NATIONAL REGISTRATION CARD',
            'Holder: Ko Kyaw Swar | NRC: 12/DAGAMA(N)098765',
            'NRC VERIFICATION PROOF',
            '#0f172a'
        );

        $createDummyImage(
            'verifications/utility_bills/dummy_bill_seeker.png',
            'YESC ELECTRICITY UTILITY BILL & METER RECORD',
            'Account: Daw Hlaing Moe & Ko Kyaw Swar | Township: Dagon, Yangon',
            'YESC UTILITY BILL PROOF',
            '#134e4a'
        );

        $createDummyImage(
            'verifications/nrc/dummy_nrc_owner.png',
            'NRC CARD (FRONT) - VERIFIED OWNER CARD',
            'Holder: Daw Hlaing Moe | NRC: 12/BAHANA(N)112233',
            'NRC VERIFICATION PROOF',
            '#0f172a'
        );

        $createDummyImage(
            'verifications/utility_bills/dummy_bill_owner.png',
            'OFFICIAL ELECTRICITY METER BILL - PROVE OWNERSHIP',
            'Account No: YESC-9923841 | Township: Bahan, Yangon',
            'YESC UTILITY BILL PROOF',
            '#134e4a'
        );

        // Payment Proofs
        $createDummyImage(
            'payment_proofs/dummy_kbzpay_proof.png',
            'KBZPAY OFFICIAL TRANSACTION SLIP',
            'TxID: 20261005998877 | Amount: 450,000 MMK | To: Daw Hlaing Moe',
            'KBZPAY SUCCESSFUL TRANSFER',
            '#0284c7'
        );
        $createDummyImage(
            'payment_proofs/dummy_wavepay_proof.png',
            'WAVEPAY MONEY TRANSFER SLIP',
            'TxID: 20261105445566 | Amount: 450,000 MMK | To: Daw Hlaing Moe',
            'WAVEPAY CONFIRMED TRANSFER',
            '#eab308'
        );

        // Avatars
        $createDummyImage('avatars/dummy_admin.png', 'ADMINISTRATOR AVATAR', 'PropDirect System Operations', 'AUTHENTICATED ADMIN', '#1e1b4b', 400, 400);
        $createDummyImage('avatars/dummy_owner.png', 'DAW HLAING MOE', 'Verified Property Owner', 'AUTHENTICATED OWNER', '#064e3b', 400, 400);
        $createDummyImage('avatars/dummy_seeker.png', 'KO KYAW SWAR', 'Verified Tenant / Seeker', 'REGISTERED SEEKER', '#1e293b', 400, 400);
        $createDummyImage('avatars/dummy_lawyer1.png', 'DAW MYA MYA (ADVOCATE)', 'Bar Council Licensed Advocate', 'VERIFIED LAWYER', '#312e81', 400, 400);
        $createDummyImage('avatars/dummy_lawyer2.png', 'U KYAW SWAR (HGP)', 'Higher Grade Pleader', 'VERIFIED LAWYER', '#3730a3', 400, 400);

        // Lawyer License Cards
        $createDummyImage(
            'lawyers/licenses/dummy_license_lawyer1.png',
            'BAR COUNCIL ADVOCATE LICENSE CARD',
            'License No: ADV-10492/2012 | Name: Daw Mya Mya',
            'OFFICIAL ADVOCATE LICENSE',
            '#1e1b4b'
        );

        $createDummyImage(
            'lawyers/licenses/dummy_license_lawyer2.png',
            'BAR COUNCIL HIGHER GRADE PLEADER LICENSE CARD',
            'License No: HGP-24810/2018 | Name: U Kyaw Swar',
            'OFFICIAL HGP LICENSE',
            '#312e81'
        );

        // Property Photos
        $createDummyImage('properties/sanchaung_apt_1.png', 'Sanchaung 2BR Living Room with Parquet', 'Padonmar Street, Sanchaung, Yangon', 'MODERN SANCHAUNG APARTMENT', '#0f766e');
        $createDummyImage('properties/sanchaung_apt_2.png', 'Sanchaung Master Bedroom & Western Bath', 'Padonmar Street, Sanchaung, Yangon', 'BEDROOM PREVIEW', '#0d9488');
        $createDummyImage('properties/hlaing_apt_1.png', 'Hlaing Cozy Apartment & Kitchen', 'Parami Road, Ward 12, Hlaing, Yangon', 'HLAING APARTMENT', '#1d4ed8');
        $createDummyImage('properties/yankin_condo_1.png', 'Yankin Condo Panoramic Living Space', 'Kanbe Road, Yankin, Yangon', 'LUXURY CONDO', '#4338ca');
        $createDummyImage('properties/yankin_condo_2.png', 'Yankin Condo Master Bedroom & Balcony', 'Kanbe Road, Yankin, Yangon', 'CONDO INTERIOR', '#6366f1');
        $createDummyImage('properties/tamwe_apt_1.png', 'Tamwe 1st Floor Furnished Apartment', 'Kyauk Myaung, Tamwe, Yangon', 'FURNISHED 1ST FLOOR', '#b45309');
        $createDummyImage('properties/s_okkalapa_house_1.png', 'South Okkalapa 2-Storey House & Compound', 'Ward 7, South Okkalapa, Yangon', 'WHOLE HOUSE COMPOUND', '#15803d');
        $createDummyImage('properties/n_dagon_land_1.png', 'North Dagon 40x60 Land & House (60-Yr Grant)', 'Ward 33, North Dagon, Yangon', 'DIRECT OWNER SALE', '#7c2d12');

        // 1. Admin Account
        $admin = User::firstOrCreate(
            ['email' => 'admin@propdirect.com'],
            [
                'name' => 'PropDirect Administrator',
                'phone' => '09999000111',
                'password' => Hash::make('password'),
                'secondary_password' => Hash::make('admin1234'),
                'role' => 'admin',
                'is_verified_owner' => false,
                'avatar' => 'avatars/dummy_admin.png',
                'nrc_number' => '12/BAHANA(N)000001',
                'occupation' => 'Platform System Admin',
                'current_address' => 'No. 12, Kabar Aye Pagoda Road, Bahan Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        // 2. Verified Owner Account
        $owner = User::firstOrCreate(
            ['email' => 'owner@propdirect.com'],
            [
                'name' => 'Daw Hlaing Moe',
                'phone' => '09111222333',
                'telegram_chat_id' => '123456789',
                'password' => Hash::make('password'),
                'role' => 'owner',
                'is_verified_owner' => true,
                'avatar' => 'avatars/dummy_owner.png',
                'nrc_number' => '12/BAHANA(N)112233',
                'occupation' => 'Real Estate Investor & Business Owner',
                'current_address' => 'No. 45, Pearl Condo, Bahan Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        // Verified record for Owner
        OwnerVerification::firstOrCreate(
            ['user_id' => $owner->id],
            [
                'nrc_number' => '12/BAHANA(N)112233',
                'nrc_front_image' => 'verifications/nrc/dummy_nrc_owner.png',
                'utility_bill_image' => 'verifications/utility_bills/dummy_bill_owner.png',
                'status' => 'approved',
                'admin_remark' => 'Verified genuine owner via YESC meter inspection and NRC matching.',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now()->subDays(2),
            ]
        );

        // 3. Unverified Seeker Account with 1 PENDING verification request
        $seeker = User::firstOrCreate(
            ['email' => 'seeker@propdirect.com'],
            [
                'name' => 'Ko Kyaw Swar',
                'phone' => '09444555666',
                'telegram_chat_id' => '987654321',
                'password' => Hash::make('password'),
                'role' => 'seeker',
                'is_verified_owner' => false,
                'avatar' => 'avatars/dummy_seeker.png',
                'nrc_number' => '12/DAGAMA(N)098765',
                'occupation' => 'Senior Software Engineer',
                'current_address' => 'No. 78, Insein Road, Hlaing Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        OwnerVerification::firstOrCreate(
            ['user_id' => $seeker->id],
            [
                'nrc_number' => '12/DAGAMA(N)098765',
                'nrc_front_image' => 'verifications/nrc/dummy_nrc_seeker.png',
                'utility_bill_image' => 'verifications/utility_bills/dummy_bill_seeker.png',
                'status' => 'pending',
                'admin_remark' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
            ]
        );

        // 3.2 Second Complete Seeker / Tenant
        $tenant = User::firstOrCreate(
            ['email' => 'tenant@propdirect.com'],
            [
                'name' => 'Ma Thinzar Nwe',
                'phone' => '09333444555',
                'telegram_chat_id' => '987654321',
                'password' => Hash::make('password'),
                'role' => 'seeker',
                'is_verified_owner' => false,
                'avatar' => 'avatars/dummy_seeker.png',
                'nrc_number' => '12/KAMAYU(N)123456',
                'occupation' => 'Finance Manager',
                'current_address' => 'No. 15, Hledan Road, Kamayut Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        // 4. Verified Lawyer 1: Daw Mya Mya (Advocate)
        $lawyer1 = User::firstOrCreate(
            ['email' => 'lawyer1@propdirect.com'],
            [
                'name' => 'Daw Mya Mya',
                'phone' => '09777888999',
                'password' => Hash::make('password'),
                'role' => 'lawyer',
                'is_verified_owner' => false,
                'avatar' => 'avatars/dummy_lawyer1.png',
                'nrc_number' => '12/LATHA(N)054321',
                'occupation' => 'Advocate (တရားလွှတ်တော်ရှေ့နေ)',
                'current_address' => 'No. 24, Sayar San Road, Bahan Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        LawyerProfile::firstOrCreate(
            ['user_id' => $lawyer1->id],
            [
                'license_number' => 'ADV-10492/2012',
                'lawyer_type' => 'advocate',
                'degree' => 'LL.B, D.B.L (Yangon University)',
                'experience_years' => 12,
                'specialization' => 'Grant Verification, Sale & Lease Contracts, Newspaper Notice, Title Clearance',
                'consultation_fee' => 50000.00,
                'contract_fee' => 150000.00,
                'bio' => 'Over 12 years of specialized legal experience in Yangon real estate contracts, land title verifications, BCC compliance, and cross-party lease agreements. Committed to fast, safe, and transparent property transactions without unneeded broker overhead.',
                'license_card_image' => 'lawyers/licenses/dummy_license_lawyer1.png',
                'office_township' => 'Bahan',
                'status' => 'approved',
                'admin_remark' => 'Bar Council Advocate credentials verified and verified active standing.',
            ]
        );

        // 5. Verified Lawyer 2: U Kyaw Swar (HGP)
        $lawyer2 = User::firstOrCreate(
            ['email' => 'lawyer2@propdirect.com'],
            [
                'name' => 'U Kyaw Swar',
                'phone' => '09888999000',
                'password' => Hash::make('password'),
                'role' => 'lawyer',
                'is_verified_owner' => false,
                'avatar' => 'avatars/dummy_lawyer2.png',
                'nrc_number' => '12/KAMAYA(N)041234',
                'occupation' => 'Higher Grade Pleader (အထက်တန်းရှေ့နေ)',
                'current_address' => 'No. 15, Hledan Center, Kamayut Township, Yangon',
                'is_profile_complete' => true,
                'email_verified_at' => now(),
            ]
        );

        LawyerProfile::firstOrCreate(
            ['user_id' => $lawyer2->id],
            [
                'license_number' => 'HGP-24810/2018',
                'lawyer_type' => 'higher_grade_pleader',
                'degree' => 'LL.B, D.B.L',
                'experience_years' => 6,
                'specialization' => 'BCC Title Check, Rental Agreement Drafting, Power of Attorney, Tenancy Disputes',
                'consultation_fee' => 30000.00,
                'contract_fee' => 80000.00,
                'bio' => 'Dedicated Higher Grade Pleader specializing in Yangon residential rental contracts, tenancy disputes, BCC title verification, and notary services. Friendly and prompt consultation for landlords and tenants.',
                'license_card_image' => 'lawyers/licenses/dummy_license_lawyer2.png',
                'office_township' => 'Kamayut',
                'status' => 'approved',
                'admin_remark' => 'Bar Council HGP license and chamber address verified.',
            ]
        );

        // 6. Realistic Yangon Properties (under Owner Daw Hlaing Moe)
        // 1. Sanchaung Apartment (Rent, 400,000 MMK / 4 Lakh)
        Property::updateOrCreate(
            ['slug' => 'modern-sanchaung-2-bedroom-apartment-lift-generator'],
            [
                'owner_id' => $owner->id,
                'title' => 'Modern Sanchaung 2-Bedroom Apartment with Lift & Generator',
                'description' => 'Bright and airy 2nd floor apartment in Sanchaung near Padonmar Park. Fully decorated with high-grade parquet flooring, 2 inverter air conditioners, western toilet, lift with 24/7 backup generator. Ideal for expats or small families looking for quiet yet central living.',
                'listing_type' => 'rent',
                'property_type' => 'apartment',
                'price' => 400000.00,
                'security_deposit' => 400000.00,
                'township' => 'Sanchaung',
                'city' => 'Yangon',
                'address' => 'Padonmar Street, Sanchaung Township, Yangon',
                'width_ft' => 15.00,
                'length_ft' => 60.00,
                'area_sqft' => 900,
                'bedrooms' => 2,
                'bathrooms' => 1,
                'floor_level' => '2nd',
                'toilet_type' => 'western',
                'aircon_count' => 2,
                'flooring_type' => 'parquet',
                'amenities' => ['lift', 'generator', 'water_heater', 'own_meter', 'furniture'],
                'house_rules' => ['no_pets', 'family_only', 'no_sublease'],
                'min_contract_months' => 6,
                'advance_payment_months' => 3,
                'ownership_type' => 'bcc_ready',
                'status' => 'available',
                'images' => ['properties/sanchaung_apt_1.png', 'properties/sanchaung_apt_2.png'],
            ]
        );

        // 2. Hlaing Apartment (Rent, 350,000 MMK - tests 4 Lakh -12.5% tolerance)
        Property::updateOrCreate(
            ['slug' => 'cozy-hlaing-mict-vicinity-apartment-own-meter'],
            [
                'owner_id' => $owner->id,
                'title' => 'Cozy Hlaing MICT Vicinity Apartment with Own Meter',
                'description' => 'Peaceful 3rd floor apartment near MICT Park and Insein Road. Tiled floors, 1 Daikin aircon, clean western toilet, separate meter and water pump. Walkable to bus stops and supermarkets.',
                'listing_type' => 'rent',
                'property_type' => 'apartment',
                'price' => 350000.00,
                'security_deposit' => 350000.00,
                'township' => 'Hlaing',
                'city' => 'Yangon',
                'address' => 'Parami Road, Ward 12, Hlaing Township, Yangon',
                'width_ft' => 12.50,
                'length_ft' => 50.00,
                'area_sqft' => 625,
                'bedrooms' => 1,
                'bathrooms' => 1,
                'floor_level' => '3rd',
                'toilet_type' => 'western',
                'aircon_count' => 1,
                'flooring_type' => 'tiles',
                'amenities' => ['own_meter', 'water_heater'],
                'house_rules' => ['no_sublease'],
                'min_contract_months' => 6,
                'advance_payment_months' => 1,
                'ownership_type' => 'bcc_ready',
                'status' => 'available',
                'images' => ['properties/hlaing_apt_1.png'],
            ]
        );

        // 3. Yankin Condo (Rent, 450,000 MMK - tests 4 Lakh +12.5% tolerance)
        Property::updateOrCreate(
            ['slug' => 'luxury-yankin-sedona-facing-condo-reserved-parking'],
            [
                'owner_id' => $owner->id,
                'title' => 'Luxury Yankin Sedona-Facing Condo with Reserved Parking',
                'description' => 'High-floor premium condo in heart of Yankin. Panoramic views, dual western and squat bathrooms, master bedroom with en-suite, 3 air conditioners, full teak parquet, 24-hr security, lift, standby generator, and designated underground car parking.',
                'listing_type' => 'rent',
                'property_type' => 'condo',
                'price' => 450000.00,
                'security_deposit' => 900000.00,
                'township' => 'Yankin',
                'city' => 'Yangon',
                'address' => 'Kanbe Road, Yankin Township, Yangon',
                'width_ft' => 20.00,
                'length_ft' => 60.00,
                'area_sqft' => 1200,
                'bedrooms' => 2,
                'bathrooms' => 2,
                'floor_level' => '5th',
                'toilet_type' => 'both',
                'aircon_count' => 3,
                'flooring_type' => 'parquet',
                'amenities' => ['lift', 'generator', 'car_parking', 'water_heater', 'security_guard', 'furniture', 'own_meter'],
                'house_rules' => ['no_pets', 'no_sublease'],
                'min_contract_months' => 12,
                'advance_payment_months' => 6,
                'ownership_type' => 'bcc_ready',
                'status' => 'available',
                'images' => ['properties/yankin_condo_1.png', 'properties/yankin_condo_2.png'],
            ]
        );

        // 4. Tamwe Apartment (Rent, 380,000 MMK)
        Property::updateOrCreate(
            ['slug' => 'fully-furnished-tamwe-1st-floor-apartment-ocean'],
            [
                'owner_id' => $owner->id,
                'title' => 'Fully Furnished Tamwe 1st Floor Apartment Near Ocean Supercenter',
                'description' => 'Convenient 1st floor apartment in Tamwe, easy access without lift fatigue. Fully furnished with refrigerator, bed, sofa, dining set, 1 aircon, tiles floor, and western bathroom.',
                'listing_type' => 'rent',
                'property_type' => 'apartment',
                'price' => 380000.00,
                'security_deposit' => 380000.00,
                'township' => 'Tamwe',
                'city' => 'Yangon',
                'address' => 'Kyauk Myaung, Tamwe Township, Yangon',
                'width_ft' => 15.00,
                'length_ft' => 60.00,
                'area_sqft' => 900,
                'bedrooms' => 2,
                'bathrooms' => 1,
                'floor_level' => '1st',
                'toilet_type' => 'western',
                'aircon_count' => 1,
                'flooring_type' => 'tiles',
                'amenities' => ['furniture', 'own_meter', 'water_heater'],
                'house_rules' => ['family_only'],
                'min_contract_months' => 6,
                'advance_payment_months' => 3,
                'ownership_type' => 'bcc_ready',
                'status' => 'available',
                'images' => ['properties/tamwe_apt_1.png'],
            ]
        );

        // 5. South Okkalapa Whole House (Rent, 1,200,000 MMK)
        Property::updateOrCreate(
            ['slug' => 'spacious-2-storey-detached-house-car-compound-south-okkalapa'],
            [
                'owner_id' => $owner->id,
                'title' => 'Spacious 2-Storey Detached House with Car Compound in South Okkalapa',
                'description' => 'Independent 2-storey house situated on a 40x60 plot in South Okkalapa 7th Ward. Features 4 bedrooms, 3 bathrooms, spacious parking for 2 cars, high perimeter wall, private water tube well, own electric meter.',
                'listing_type' => 'rent',
                'property_type' => 'house',
                'price' => 1200000.00,
                'security_deposit' => 2400000.00,
                'township' => 'South Okkalapa',
                'city' => 'Yangon',
                'address' => 'Ward 7, South Okkalapa Township, Yangon',
                'width_ft' => 40.00,
                'length_ft' => 60.00,
                'area_sqft' => 2400,
                'bedrooms' => 4,
                'bathrooms' => 3,
                'floor_level' => 'whole_house',
                'toilet_type' => 'western',
                'aircon_count' => 4,
                'flooring_type' => 'parquet',
                'amenities' => ['car_parking', 'own_meter', 'water_heater'],
                'house_rules' => ['no_sublease'],
                'min_contract_months' => 12,
                'advance_payment_months' => 6,
                'ownership_type' => 'grant_60_years',
                'status' => 'available',
                'images' => ['properties/s_okkalapa_house_1.png'],
            ]
        );

        // 6. North Dagon Landed House (Sale, 350,000,000 MMK / 3,500 Lakh)
        Property::updateOrCreate(
            ['slug' => 'prime-40x60-north-dagon-landed-property-60-year-grant-title'],
            [
                'owner_id' => $owner->id,
                'title' => 'Prime 40x60 North Dagon Landed Property with 60-Year Grant Title',
                'description' => 'Direct owner sale. Genuine 60-year grant (နှစ် ၆၀ ဂရန်) land plot with a solid single-storey brick building in North Dagon 33rd Ward. Clean ownership history, ready for title verification and registration with your chosen lawyer. Wide concrete road with good drainage.',
                'listing_type' => 'sale',
                'property_type' => 'house',
                'price' => 350000000.00,
                'security_deposit' => null,
                'township' => 'North Dagon',
                'city' => 'Yangon',
                'address' => 'Ward 33, North Dagon Township, Yangon',
                'width_ft' => 40.00,
                'length_ft' => 60.00,
                'area_sqft' => 2400,
                'bedrooms' => 3,
                'bathrooms' => 2,
                'floor_level' => 'whole_house',
                'toilet_type' => 'western',
                'aircon_count' => 2,
                'flooring_type' => 'tiles',
                'amenities' => ['car_parking', 'own_meter'],
                'house_rules' => null,
                'min_contract_months' => null,
                'advance_payment_months' => null,
                'ownership_type' => 'grant_60_years',
                'status' => 'available',
                'images' => ['properties/n_dagon_land_1.png'],
            ]
        );

        // 7. Seed 25 Realistic Search Logs for Market Demand Analytics
        $searchSamples = [
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '2nd', 'target_price' => 400000, 'days_ago' => 0],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '1st', 'target_price' => 380000, 'days_ago' => 0],
            ['township' => 'Hlaing', 'listing_type' => 'rent', 'dimension_preset' => '12.5x50', 'floor_level' => '3rd', 'target_price' => 350000, 'days_ago' => 1],
            ['township' => 'Kamayut', 'listing_type' => 'rent', 'dimension_preset' => '20x60', 'floor_level' => '4th', 'target_price' => 450000, 'days_ago' => 1],
            ['township' => 'Yankin', 'listing_type' => 'rent', 'dimension_preset' => '20x60', 'floor_level' => '5th', 'target_price' => 500000, 'days_ago' => 1],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '2nd', 'target_price' => 400000, 'days_ago' => 2],
            ['township' => 'Tamwe', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '1st', 'target_price' => 380000, 'days_ago' => 2],
            ['township' => 'South Okkalapa', 'listing_type' => 'rent', 'dimension_preset' => '40x60', 'floor_level' => 'whole_house', 'target_price' => 1200000, 'days_ago' => 2],
            ['township' => 'Hlaing', 'listing_type' => 'rent', 'dimension_preset' => '12.5x50', 'floor_level' => '2nd', 'target_price' => 320000, 'days_ago' => 3],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '3rd', 'target_price' => 420000, 'days_ago' => 3],
            ['township' => 'North Dagon', 'listing_type' => 'sale', 'dimension_preset' => '40x60', 'floor_level' => 'whole_house', 'target_price' => 350000000, 'days_ago' => 3],
            ['township' => 'Bahan', 'listing_type' => 'rent', 'dimension_preset' => '25x50', 'floor_level' => '2nd', 'target_price' => 700000, 'days_ago' => 4],
            ['township' => 'Kamayut', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => 'ground', 'target_price' => 450000, 'days_ago' => 4],
            ['township' => 'Yankin', 'listing_type' => 'rent', 'dimension_preset' => '20x60', 'floor_level' => '3rd', 'target_price' => 480000, 'days_ago' => 4],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '1st', 'target_price' => 390000, 'days_ago' => 5],
            ['township' => 'Hlaing', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '2nd', 'target_price' => 370000, 'days_ago' => 5],
            ['township' => 'Tamwe', 'listing_type' => 'rent', 'dimension_preset' => '12.5x50', 'floor_level' => 'ground', 'target_price' => 330000, 'days_ago' => 5],
            ['township' => 'Bahan', 'listing_type' => 'sale', 'dimension_preset' => '40x60', 'floor_level' => 'whole_house', 'target_price' => 800000000, 'days_ago' => 6],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '12.5x50', 'floor_level' => '3rd', 'target_price' => 340000, 'days_ago' => 6],
            ['township' => 'Kamayut', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '2nd', 'target_price' => 410000, 'days_ago' => 6],
            ['township' => 'Yankin', 'listing_type' => 'rent', 'dimension_preset' => '20x60', 'floor_level' => '5th', 'target_price' => 460000, 'days_ago' => 6],
            ['township' => 'South Okkalapa', 'listing_type' => 'rent', 'dimension_preset' => '40x60', 'floor_level' => 'whole_house', 'target_price' => 1100000, 'days_ago' => 6],
            ['township' => 'Sanchaung', 'listing_type' => 'rent', 'dimension_preset' => '15x60', 'floor_level' => '2nd', 'target_price' => 400000, 'days_ago' => 0],
            ['township' => 'Hlaing', 'listing_type' => 'rent', 'dimension_preset' => '12.5x50', 'floor_level' => '1st', 'target_price' => 360000, 'days_ago' => 0],
            ['township' => 'Yankin', 'listing_type' => 'rent', 'dimension_preset' => '20x60', 'floor_level' => '4th', 'target_price' => 450000, 'days_ago' => 0],
        ];

        foreach ($searchSamples as $s) {
            $createdTime = Carbon::now()->subDays($s['days_ago'])->subHours(rand(1, 10));
            SearchLog::create([
                'user_id' => $seeker->id,
                'township' => $s['township'],
                'listing_type' => $s['listing_type'],
                'dimension_preset' => $s['dimension_preset'],
                'floor_level' => $s['floor_level'],
                'target_price' => $s['target_price'],
                'created_at' => $createdTime,
                'updated_at' => $createdTime,
            ]);
        }

        // 8. Seed Sample App Notifications
        AppNotification::create([
            'user_id' => $admin->id,
            'title' => 'KYC Application Pending Audit',
            'message' => 'Ko Kyaw Swar submitted National Registration Card and YESC meter bill for ownership verification.',
            'type' => 'verification',
            'action_url' => route('admin.verifications.index'),
            'read_at' => null,
            'created_at' => now()->subHours(2),
        ]);

        AppNotification::create([
            'user_id' => $admin->id,
            'title' => 'Bar Council Advocate Verified',
            'message' => 'Daw Mya Mya advocate license credentials ADV-10492/2012 successfully verified and activated.',
            'type' => 'system',
            'action_url' => route('admin.lawyers.index'),
            'read_at' => now()->subHours(5),
            'created_at' => now()->subHours(6),
        ]);

        AppNotification::create([
            'user_id' => $owner->id,
            'title' => 'Ownership Verification Approved ✓',
            'message' => 'Congratulations! Your owner verification has been approved. You can now post direct properties.',
            'type' => 'verification',
            'action_url' => route('owner.properties.create'),
            'read_at' => null,
            'created_at' => now()->subDays(1),
        ]);

        AppNotification::create([
            'user_id' => $seeker->id,
            'title' => 'Welcome to PropDirect P2P',
            'message' => 'Explore 100% verified, zero-broker real estate listings directly in Yangon.',
            'type' => 'system',
            'action_url' => route('properties.index'),
            'read_at' => null,
            'created_at' => now()->subDays(2),
        ]);

        // 9. Seed Phase 3 Viewing Requests & P2P Messages
        $sanchaungProp = Property::where('slug', 'modern-sanchaung-2-bedroom-apartment-lift-generator')->first();
        $yankinProp = Property::where('slug', 'luxury-yankin-sedona-facing-condo-reserved-parking')->first();
        $northDagonProp = Property::where('slug', 'prime-40x60-north-dagon-landed-property-60-year-grant-title')->first();

        // 9.1 Accepted viewing request with unlocked contact & chat thread (Seeker Ko Kyaw Swar)
        if ($sanchaungProp) {
            $acceptedViewing = ViewingRequest::updateOrCreate(
                [
                    'property_id' => $sanchaungProp->id,
                    'seeker_id' => $seeker->id,
                ],
                [
                    'owner_id' => $owner->id,
                    'preferred_date' => Carbon::tomorrow()->toDateString(),
                    'preferred_time' => 'Morning (9:00 AM - 12:00 PM)',
                    'message' => 'Hello Daw Hlaing Moe, I work nearby at Kamayut and would like to inspect the unit and test the lift backup generator.',
                    'status' => 'accepted',
                    'contact_unlocked' => true,
                    'is_disputed' => false,
                ]
            );

            // Seed P2P Chat Messages
            ViewingMessage::create([
                'viewing_request_id' => $acceptedViewing->id,
                'sender_id' => $seeker->id,
                'message' => 'မင်္ဂလာပါ ဒေါ်လှိုင်မိုးခင်ဗျာ၊ မနက်ဖြန် မနက် ၁၀ နာရီလောက် လာကြည့်လို့ရမလားခင်ဗျာ။',
                'created_at' => Carbon::now()->subHours(5),
            ]);

            ViewingMessage::create([
                'viewing_request_id' => $acceptedViewing->id,
                'sender_id' => $owner->id,
                'message' => 'ရပါတယ် ကိုကျော်စွာ။ တိုက်ခန်းမှာ အဆင်သင့်ရှိနေပါမယ်။ ဖုန်းနံပါတ် တိုက်ရိုက်ခေါ်နိုင်ပါပြီနော်။',
                'read_at' => Carbon::now()->subHours(3),
                'created_at' => Carbon::now()->subHours(4),
            ]);

            ViewingMessage::create([
                'viewing_request_id' => $acceptedViewing->id,
                'sender_id' => $seeker->id,
                'message' => 'ကျေးဇူးတင်ပါတယ်ခင်ဗျာ၊ မနက်ဖြန် အရောက်လာပါမယ်။',
                'created_at' => Carbon::now()->subHours(2),
            ]);
        }

        // 9.2 Disputed Viewing Request (For Recruiter Privacy & Audit Investigation Showcase)
        if ($yankinProp) {
            $disputedViewing = ViewingRequest::updateOrCreate(
                [
                    'property_id' => $yankinProp->id,
                    'seeker_id' => $tenant->id,
                ],
                [
                    'owner_id' => $owner->id,
                    'preferred_date' => Carbon::now()->subDays(2)->toDateString(),
                    'preferred_time' => 'Morning (9:00 AM - 12:00 PM)',
                    'message' => 'Interested in the Yankin Condo unit with backup generator.',
                    'status' => 'accepted',
                    'contact_unlocked' => true,
                    'is_disputed' => true,
                    'dispute_reason' => 'Broker Impersonation: Landlord demanded a 1-month unofficial agent commission fee outside the platform and threatened to cancel viewing.',
                    'disputed_by' => $tenant->id,
                    'disputed_at' => Carbon::now()->subHours(10),
                ]
            );

            ViewingMessage::create([
                'viewing_request_id' => $disputedViewing->id,
                'sender_id' => $tenant->id,
                'message' => 'Hello, I received your call asking for a 1-month commission fee upfront. PropDirect is a zero-broker platform. Please confirm the fee terms.',
                'created_at' => Carbon::now()->subHours(12),
            ]);

            ViewingMessage::create([
                'viewing_request_id' => $disputedViewing->id,
                'sender_id' => $owner->id,
                'message' => 'All units in this area require service compensation fees before viewing keys can be handed over.',
                'created_at' => Carbon::now()->subHours(11),
            ]);
        }

        // 9.3 Rescheduled viewing request (Tenant Ma Thinzar Nwe for Tamwe Unit)
        $tamweProp = Property::where('slug', 'like', '%tamwe%')->first();
        if ($tamweProp) {
            ViewingRequest::updateOrCreate(
                [
                    'property_id' => $tamweProp->id,
                    'seeker_id' => $tenant->id,
                ],
                [
                    'owner_id' => $owner->id,
                    'preferred_date' => Carbon::now()->addDays(2)->toDateString(),
                    'preferred_time' => 'Morning (9:00 AM - 12:00 PM)',
                    'rescheduled_date' => Carbon::now()->addDays(3)->toDateString(),
                    'rescheduled_time' => 'Afternoon (1:00 PM - 5:00 PM)',
                    'owner_note' => 'I have a bank appointment in the morning. Please come in the afternoon instead.',
                    'message' => 'Interested in the furnished Tamwe 1st floor unit.',
                    'status' => 'rescheduled',
                    'contact_unlocked' => false,
                    'is_disputed' => false,
                ]
            );
        }

        // 10. Seed Sample Lawyer Inquiries
        $lawyerProfile1 = LawyerProfile::where('user_id', $lawyer1->id)->first();
        if ($lawyerProfile1) {
            // 10.1 Accepted Inquiry: Tenant hired Daw Mya Mya for Grant verification on North Dagon property
            LawyerInquiry::updateOrCreate(
                [
                    'lawyer_profile_id' => $lawyerProfile1->id,
                    'client_id' => $tenant->id,
                    'service_type' => 'grant_verification',
                ],
                [
                    'lawyer_user_id' => $lawyer1->id,
                    'property_id' => $northDagonProp?->id,
                    'preferred_date' => Carbon::now()->addDays(5)->toDateString(),
                    'quoted_fee' => 70000.00,
                    'notes' => 'Need official verification of the 60-year grant title deed and City Development Committee (YCDC) land records before placing earnest deposit.',
                    'lawyer_response' => 'Consultation appointment confirmed. Please bring certified copies of the grant, cadastral map (မြေပုံ/မြေရာဇဝင်), and seller NRC.',
                    'status' => 'accepted',
                ]
            );

            // 10.2 Pending Inquiry: Owner Daw Hlaing Moe requested lease contract drafting
            LawyerInquiry::updateOrCreate(
                [
                    'lawyer_profile_id' => $lawyerProfile1->id,
                    'client_id' => $owner->id,
                    'service_type' => 'lease_contract',
                ],
                [
                    'lawyer_user_id' => $lawyer1->id,
                    'property_id' => $sanchaungProp?->id,
                    'preferred_date' => Carbon::now()->addDays(4)->toDateString(),
                    'quoted_fee' => 100000.00,
                    'notes' => 'Require standard residential lease agreement drafting with strict no-sublease and generator maintenance clauses.',
                    'lawyer_response' => null,
                    'status' => 'pending',
                ]
            );
        }

        // 11. Seed Phase 4 Smart Lease Contracts with Multi-Version Negotiation
        if ($sanchaungProp) {
            // Contract 1: CNT-2026-001 (Active, 3 Versions Negotiation)
            $contract1 = Contract::updateOrCreate(
                ['contract_code' => 'CNT-2026-001'],
                [
                    'property_id' => $sanchaungProp->id,
                    'owner_id' => $owner->id,
                    'tenant_id' => $seeker->id,
                    'viewing_request_id' => $acceptedViewing?->id,
                    'start_date' => Carbon::now()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->startOfMonth()->addYear()->subDay()->toDateString(),
                    'monthly_rent' => 450000.00,
                    'deposit_amount' => 500000.00,
                    'rent_due_day' => 5,
                    'current_version' => 3,
                    'owner_signed_at' => Carbon::now()->subDays(2),
                    'tenant_signed_at' => Carbon::now()->subDays(1),
                    'activated_at' => Carbon::now()->subDays(1),
                    'status' => 'active',
                ]
            );

            // Version 1 (Owner Draft)
            ContractVersion::updateOrCreate(
                ['contract_id' => $contract1->id, 'version_number' => 1],
                [
                    'monthly_rent' => 480000.00,
                    'deposit_amount' => 960000.00, // 2 months
                    'advance_payment_months' => 3,
                    'rent_due_day' => 1,
                    'start_date' => Carbon::now()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->startOfMonth()->addYear()->subDay()->toDateString(),
                    'terms_and_conditions' => "Standard residential lease agreement prepared by Landlord Daw Hlaing Moe.",
                    'house_rules_snapshot' => $sanchaungProp->house_rules,
                    'revision_request_note' => 'Initial lease draft prepared by Landlord with 2-month deposit and 3-month advance.',
                    'structured_clauses' => [
                        [
                            'clause_number' => 1,
                            'title_en' => 'Premises & Permitted Residential Use',
                            'title_mm' => 'ငှားရမ်းသည့်နေရာနှင့် လူနေထိုင်ခွင့်',
                            'content_en' => "The Landlord leases the apartment unit in Sanchaung strictly for quiet residential use. Commercial operations and unauthorized subleasing are strictly prohibited.",
                            'content_mm' => "အိမ်ရှင်သည် စမ်းချောင်းမြို့နယ်ရှိ တိုက်ခန်းအား လူနေထိုင်ရန် ရည်ရွယ်ချက်ဖြင့်သာ ငှားရမ်းပါသည်။ စီးပွားရေးလုပ်ငန်း လုပ်ကိုင်ခြင်းနှင့် တစ်ဆင့်ပြန်ငှားခြင်း လုံးဝ(လုံးဝ) မပြုလုပ်ရပါ။",
                        ],
                        [
                            'clause_number' => 2,
                            'title_en' => 'Rent Payment & Due Date',
                            'title_mm' => 'ငှားရမ်းခ ပေးချေမှုနှင့် သတ်မှတ်ရက်',
                            'content_en' => "Monthly rent of 480,000 MMK must be paid in advance on or before the 1st day of each calendar month.",
                            'content_mm' => "လစဉ်ငှားရမ်းခ ၄၈၀,၀၀၀ ကျပ်အား လဆန်း ၁ ရက်နေ့မတိုင်မီ ကြိုတင်ပေးချေရပါမည်။",
                        ],
                        [
                            'clause_number' => 3,
                            'title_en' => 'Security Deposit',
                            'title_mm' => 'အာမခံစပေါ်ငွေ',
                            'content_en' => "A 2-month security deposit of 960,000 MMK shall be held by the Landlord for utility arrears and restorations.",
                            'content_mm' => "အာမခံစပေါ်ငွေ ၂ လစာ ၉၆၀,၀၀၀ ကျပ်အား မီတာခကြွေးကျန်နှင့် ပြင်ဆင်စရိတ်များအတွက် အိမ်ရှင်က ထိန်းသိမ်းထားရှိပါမည်။",
                        ],
                    ],
                    'change_summary' => 'Initial contract draft created and signed by Landlord.',
                    'created_by' => $owner->id,
                    'created_at' => Carbon::now()->subDays(5),
                ]
            );

            // Version 2 (Tenant Revision Counter-Offer)
            ContractVersion::updateOrCreate(
                ['contract_id' => $contract1->id, 'version_number' => 2],
                [
                    'monthly_rent' => 450000.00,
                    'deposit_amount' => 450000.00, // 1 month
                    'advance_payment_months' => 1,
                    'rent_due_day' => 5,
                    'start_date' => Carbon::now()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->startOfMonth()->addYear()->subDay()->toDateString(),
                    'terms_and_conditions' => "Tenant counter-offer: rent adjusted to 450,000 Ks, deposit 1 month, due day 5th.",
                    'house_rules_snapshot' => $sanchaungProp->house_rules,
                    'revision_request_note' => 'အိမ်လခကို ၄၅၀,၀၀၀ ကျပ်သို့ ညှိနှိုင်းပေးပါရန်နှင့် လစာထုတ်ရက်ဖြစ်သည့် လဆန်း ၅ ရက်နေ့တွင် ပေးချေလိုပါသည်ရှင့်။ စပေါ်ငွေကိုလည်း ၁ လစာသာ ထားရှိပေးစေလိုပါသည်ရှင်။',
                    'structured_clauses' => [
                        [
                            'clause_number' => 1,
                            'title_en' => 'Premises & Permitted Residential Use',
                            'title_mm' => 'ငှားရမ်းသည့်နေရာနှင့် လူနေထိုင်ခွင့်',
                            'content_en' => "The Landlord leases the apartment unit in Sanchaung strictly for quiet residential use. Commercial operations and unauthorized subleasing are strictly prohibited.",
                            'content_mm' => "အိမ်ရှင်သည် စမ်းချောင်းမြို့နယ်ရှိ တိုက်ခန်းအား လူနေထိုင်ရန် ရည်ရွယ်ချက်ဖြင့်သာ ငှားရမ်းပါသည်။ စီးပွားရေးလုပ်ငန်း လုပ်ကိုင်ခြင်းနှင့် တစ်ဆင့်ပြန်ငှားခြင်း လုံးဝ(လုံးဝ) မပြုလုပ်ရပါ။",
                        ],
                        [
                            'clause_number' => 2,
                            'title_en' => 'Rent Payment & Due Date',
                            'title_mm' => 'ငှားရမ်းခ ပေးချေမှုနှင့် သတ်မှတ်ရက်',
                            'content_en' => "Monthly rent of 450,000 MMK must be paid in advance on or before the 5th day of each calendar month.",
                            'content_mm' => "လစဉ်ငှားရမ်းခ ၄၅၀,၀၀၀ ကျပ်အား လဆန်း ၅ ရက်နေ့မတိုင်မီ ကြိုတင်ပေးချေရပါမည်။",
                        ],
                        [
                            'clause_number' => 3,
                            'title_en' => 'Security Deposit',
                            'title_mm' => 'အာမခံစပေါ်ငွေ',
                            'content_en' => "A 1-month security deposit of 450,000 MMK shall be held by the Landlord for utility arrears and restorations.",
                            'content_mm' => "အာမခံစပေါ်ငွေ ၁ လစာ ၄၅၀,၀၀၀ ကျပ်အား မီတာခကြွေးကျန်နှင့် ပြင်ဆင်စရိတ်များအတွက် အိမ်ရှင်က ထိန်းသိမ်းထားရှိပါမည်။",
                        ],
                    ],
                    'change_summary' => 'Rent decreased by 30,000 Ks (-6.3%). Deposit decreased by 510,000 Ks (-53.1%). Rent due day changed from 1st to 5th. Advance months reduced from 3 to 1 month.',
                    'created_by' => $seeker->id,
                    'created_at' => Carbon::now()->subDays(3),
                ]
            );

            // Version 3 (Final Compromise & Dual Execution)
            ContractVersion::updateOrCreate(
                ['contract_id' => $contract1->id, 'version_number' => 3],
                [
                    'monthly_rent' => 450000.00,
                    'deposit_amount' => 500000.00,
                    'advance_payment_months' => 1,
                    'rent_due_day' => 5,
                    'start_date' => Carbon::now()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->startOfMonth()->addYear()->subDay()->toDateString(),
                    'terms_and_conditions' => "Agreed compromise agreement: rent 450,000 Ks, deposit 500,000 Ks, rent due 5th.",
                    'house_rules_snapshot' => $sanchaungProp->house_rules,
                    'revision_request_note' => 'Compromise accepted: 450,000 Ks monthly rent, 500,000 Ks security deposit.',
                    'structured_clauses' => [
                        [
                            'clause_number' => 1,
                            'title_en' => 'Premises & Permitted Residential Use',
                            'title_mm' => 'ငှားရမ်းသည့်နေရာနှင့် လူနေထိုင်ခွင့်',
                            'content_en' => "The Landlord leases the apartment unit in Sanchaung strictly for quiet residential use. Commercial operations and unauthorized subleasing are strictly prohibited.",
                            'content_mm' => "အိမ်ရှင်သည် စမ်းချောင်းမြို့နယ်ရှိ တိုက်ခန်းအား လူနေထိုင်ရန် ရည်ရွယ်ချက်ဖြင့်သာ ငှားရမ်းပါသည်။ စီးပွားရေးလုပ်ငန်း လုပ်ကိုင်ခြင်းနှင့် တစ်ဆင့်ပြန်ငှားခြင်း လုံးဝ(လုံးဝ) မပြုလုပ်ရပါ။",
                        ],
                        [
                            'clause_number' => 2,
                            'title_en' => 'Rent Payment & Due Date',
                            'title_mm' => 'ငှားရမ်းခ ပေးချေမှုနှင့် သတ်မှတ်ရက်',
                            'content_en' => "Monthly rent of 450,000 MMK must be paid in advance on or before the 5th day of each calendar month.",
                            'content_mm' => "လစဉ်ငှားရမ်းခ ၄၅၀,၀၀၀ ကျပ်အား လဆန်း ၅ ရက်နေ့မတိုင်မီ ကြိုတင်ပေးချေရပါမည်။",
                        ],
                        [
                            'clause_number' => 3,
                            'title_en' => 'Security Deposit',
                            'title_mm' => 'အာမခံစပေါ်ငွေ',
                            'content_en' => "A security deposit of 500,000 MMK shall be held by the Landlord for utility arrears and restorations.",
                            'content_mm' => "အာမခံစပေါ်ငွေ ၅၀၀,၀၀၀ ကျပ်အား မီတာခကြွေးကျန်နှင့် ပြင်ဆင်စရိတ်များအတွက် အိမ်ရှင်က ထိန်းသိမ်းထားရှိပါမည်။",
                        ],
                    ],
                    'change_summary' => 'Deposit adjusted to 500,000 Ks (+11.1%). Rent confirmed at 450,000 Ks. Both parties executed.',
                    'created_by' => $owner->id,
                    'created_at' => Carbon::now()->subDays(2),
                ]
            );

            // Mark property rented
            $sanchaungProp->update(['status' => 'rented']);

            // Phase 5: Seed Rent Ledger & Reminder Logs for CNT-2026-001
            $month1 = Carbon::now()->subMonths(2)->format('Y-m');
            $month2 = Carbon::now()->subMonths(1)->format('Y-m');
            $month3 = Carbon::now()->format('Y-m');
            $month4 = Carbon::now()->addMonth()->format('Y-m');

            // 1. Month 1: Paid via KBZPay with Receipt
            $payment1 = RentPayment::updateOrCreate(
                ['contract_id' => $contract1->id, 'billing_month' => $month1],
                [
                    'due_date' => Carbon::now()->subMonths(2)->day(5)->toDateString(),
                    'amount' => 450000.00,
                    'status' => 'paid',
                    'payment_method' => 'kbzpay',
                    'transaction_reference' => 'KBZ-998877',
                    'payment_proof_image' => 'payment_proofs/dummy_kbzpay_proof.png',
                    'tenant_note' => 'First month rent paid via KBZPay QuickPay.',
                    'owner_remark' => 'Confirmed received in KBZPay wallet. Receipt issued.',
                    'receipt_number' => 'RCP-202610-001',
                    'verified_by' => $owner->id,
                    'paid_at' => Carbon::now()->subMonths(2)->day(4)->setHour(14)->setMinute(30),
                    'reminder_sent' => true,
                ]
            );

            // 2. Month 2: Under Review via WavePay
            $payment2 = RentPayment::updateOrCreate(
                ['contract_id' => $contract1->id, 'billing_month' => $month2],
                [
                    'due_date' => Carbon::now()->subMonths(1)->day(5)->toDateString(),
                    'amount' => 450000.00,
                    'status' => 'under_review',
                    'payment_method' => 'wavepay',
                    'transaction_reference' => 'WAVE-445566',
                    'payment_proof_image' => 'payment_proofs/dummy_wavepay_proof.png',
                    'tenant_note' => 'Transferred via WavePay on 5th Nov. Please confirm receipt.',
                    'owner_remark' => null,
                    'receipt_number' => null,
                    'verified_by' => null,
                    'paid_at' => null,
                    'reminder_sent' => true,
                ]
            );

            // 3. Month 3: Pending past due (ready for auto-scanner to flag as overdue)
            $payment3 = RentPayment::updateOrCreate(
                ['contract_id' => $contract1->id, 'billing_month' => $month3],
                [
                    'due_date' => Carbon::now()->subDays(2)->toDateString(),
                    'amount' => 450000.00,
                    'status' => 'pending',
                    'payment_method' => null,
                    'transaction_reference' => null,
                    'payment_proof_image' => null,
                    'tenant_note' => null,
                    'owner_remark' => null,
                    'receipt_number' => null,
                    'verified_by' => null,
                    'paid_at' => null,
                    'reminder_sent' => false,
                ]
            );

            // 4. Month 4: Upcoming rent
            RentPayment::updateOrCreate(
                ['contract_id' => $contract1->id, 'billing_month' => $month4],
                [
                    'due_date' => Carbon::now()->addMonth()->day(5)->toDateString(),
                    'amount' => 450000.00,
                    'status' => 'pending',
                    'payment_method' => null,
                    'transaction_reference' => null,
                    'payment_proof_image' => null,
                    'tenant_note' => null,
                    'owner_remark' => null,
                    'receipt_number' => null,
                    'verified_by' => null,
                    'paid_at' => null,
                    'reminder_sent' => false,
                ]
            );

            // Seed 3 Realistic Outbound Reminder Logs
            ReminderLog::create([
                'contract_id' => $contract1->id,
                'rent_payment_id' => null,
                'recipient_id' => $seeker->id,
                'reminder_type' => 'contract_expiring_15d',
                'channel' => 'both',
                'message_payload' => "⏳ [PropDirect Contract Expiry Notice]\nLease agreement CNT-2026-001 for 'Padonmar Elegant Apartment' will expire soon.\nအိမ်ငှားစာချုပ် သက်တမ်းကုန်ဆုံးရန် ၁၅ ရက်သာ ကျန်ရှိပါတော့သည်။ PropDirect ပလက်ဖောင်းတွင် ဆက်လက်ဆောင်ရွက်နိုင်ပါသည်။",
                'telegram_status' => 'simulated_local',
                'created_at' => Carbon::now()->subDays(2),
            ]);

            ReminderLog::create([
                'contract_id' => $contract1->id,
                'rent_payment_id' => $payment2->id,
                'recipient_id' => $seeker->id,
                'reminder_type' => 'rent_upcoming',
                'channel' => 'both',
                'message_payload' => "🔔 [PropDirect Rent Due Reminder]\nMonthly rent of 450,000 MMK for {$month2} is due on " . Carbon::now()->subMonths(1)->day(5)->toDateString() . ".\nလစဉ်အိမ်လခ ၄၅၀,၀၀၀ ကျပ် ပေးသွင်းရန် ရက်နီးကပ်လာပါပြီ။",
                'telegram_status' => 'simulated_local',
                'created_at' => Carbon::now()->subDays(7),
            ]);

            ReminderLog::create([
                'contract_id' => $contract1->id,
                'rent_payment_id' => $payment3->id,
                'recipient_id' => $seeker->id,
                'reminder_type' => 'rent_overdue',
                'channel' => 'both',
                'message_payload' => "⚠️ [PropDirect Overdue Rent Alert]\nRent of 450,000 MMK for month {$month3} is overdue. Please upload payment proof.\nအိမ်လခပေးသွင်းရန် ရက်ကျော်လွန်နေပါသည်။ KBZPay သို့မဟုတ် WavePay ဖြင့် ပေးသွင်းပြီး အထောက်အထား တင်ပေးပါရန်။",
                'telegram_status' => 'simulated_local',
                'created_at' => Carbon::now()->subHours(6),
            ]);
        }

        // Contract 2: CNT-2026-002 (Pending Tenant Signature)
        $hlaingProp = Property::where('slug', 'cozy-hlaing-mict-vicinity-apartment-own-meter')->first();
        if ($hlaingProp) {
            $contract2 = Contract::updateOrCreate(
                ['contract_code' => 'CNT-2026-002'],
                [
                    'property_id' => $hlaingProp->id,
                    'owner_id' => $owner->id,
                    'tenant_id' => $seeker->id,
                    'start_date' => Carbon::now()->addMonth()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->addMonth()->startOfMonth()->addMonths(6)->subDay()->toDateString(),
                    'monthly_rent' => 350000.00,
                    'deposit_amount' => 350000.00,
                    'rent_due_day' => 5,
                    'current_version' => 1,
                    'owner_signed_at' => Carbon::now()->subHours(10),
                    'tenant_signed_at' => null,
                    'status' => 'pending_tenant',
                ]
            );

            ContractVersion::updateOrCreate(
                ['contract_id' => $contract2->id, 'version_number' => 1],
                [
                    'monthly_rent' => 350000.00,
                    'deposit_amount' => 350000.00,
                    'advance_payment_months' => 1,
                    'rent_due_day' => 5,
                    'start_date' => Carbon::now()->addMonth()->startOfMonth()->toDateString(),
                    'end_date' => Carbon::now()->addMonth()->startOfMonth()->addMonths(6)->subDay()->toDateString(),
                    'terms_and_conditions' => "Initial lease agreement for Cozy Hlaing MICT Apartment.",
                    'house_rules_snapshot' => $hlaingProp->house_rules,
                    'revision_request_note' => 'Initial draft signed by Landlord. Awaiting tenant review.',
                    'structured_clauses' => [
                        [
                            'clause_number' => 1,
                            'title_en' => 'Premises & Permitted Residential Use',
                            'title_mm' => 'ငှားရမ်းသည့်နေရာနှင့် လူနေထိုင်ခွင့်',
                            'content_en' => "Residential lease for Hlaing Township unit.",
                            'content_mm' => "လှိုင်မြို့နယ် တိုက်ခန်းအား လူနေထိုင်ရန်သာ ငှားရမ်းခွင့်ပြုပါသည်။",
                        ],
                    ],
                    'change_summary' => 'Initial contract draft created and signed by Landlord.',
                    'created_by' => $owner->id,
                    'created_at' => Carbon::now()->subHours(10),
                ]
            );
        }

        $this->command->info('Phase 4 & Phase 5 Seeding completed successfully!');
        $this->command->info('Contract 1: CNT-2026-001 (Active, 3 versions with visual diffs, 4 rent payment records, 3 reminder logs)');
        $this->command->info('Contract 2: CNT-2026-002 (Pending tenant review)');
        $this->command->info('Admin: admin@propdirect.com / password (Secondary: admin1234)');
        $this->command->info('Owner: owner@propdirect.com / password (with 6 Yangon properties)');
        $this->command->info('Seeker 1: seeker@propdirect.com / password (with pending KYC application)');
        $this->command->info('Seeker 2: tenant@propdirect.com / password (full profile, viewing requests & lawyer inquiry)');
        $this->command->info('Lawyer 1 (Advocate): lawyer1@propdirect.com / password');
        $this->command->info('Lawyer 2 (HGP): lawyer2@propdirect.com / password');
    }
}
