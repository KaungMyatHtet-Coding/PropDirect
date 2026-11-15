# 🏢 PropDirect (ပိုင်ရှင်တိုက်ရိုက်)
### Direct P2P Real Estate, Micro-Lease Management & Smart Contract Diff-Tracker for Myanmar

[![Laravel 11](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![React 19](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Inertia.js](https://img.shields.io/badge/Inertia.js-2.x-9553E9?style=for-the-badge&logo=inertia&logoColor=white)](https://inertiajs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Tests Passing](https://img.shields.io/badge/PHPUnit_Tests-100%25_Passing-10B981?style=for-the-badge&logo=checkmarx&logoColor=white)](https://phpunit.de)

---

## 🌟 Executive Summary & Problem Statement

In Myanmar's traditional real estate market, informal middlemen (*broker agents*) routinely charge **1 full month of rent** or **2% to 3% of the total property sale value**, while providing minimal legal protections. Property listings on social media groups are rife with fake photos, duplicate broker reposts, and unverified ownership titles. Moreover, privacy is routinely violated: phone numbers are published openly, leading to endless spam calls.

**PropDirect** is a modern, production-grade SaaS platform built specifically to disrupt this paradigm. It enables verified property owners, genuine home seekers, and licensed legal advocates to transact directly—with zero middlemen commissions.

---

## 🚀 Key Modules & Architectural Highlights

### 1. 🛡️ Anti-Broker KYC Verification & Privacy Contact Masking
* **Strict NRC & Title Deed KYC**: Before listing properties, owners must submit NRC identity cards and land grant/ownership documents (`OwnerVerification`), reviewed and approved by Platform Administrators.
* **Privacy-First Phone Masking**: Phone numbers and private owner contacts are permanently masked (`09 ••• ••• 45`) across all public listing pages.
* **Automated Contact Unlock**: Contact information is cryptographically unlocked only after the Owner officially accepts a Seeker's formal Viewing Request.
* **End-to-End Chat Privacy Gate (`is_disputed`)**: Direct P2P chat messages between seekers and owners are strictly private. Admin regulatory auditors are shielded from inspecting private conversations unless one of the participants explicitly submits a **Dispute Report** (`POST /viewings/{id}/dispute`).

### 2. 📝 Smart Lease Builder & Zero-Cost Contract Diff Engine
* **Micro-Property Lease Negotiation**: Owners can generate structured bilingual lease contracts with customizable financial and legal terms (monthly rent, security deposit, payment due day, utility terms, sublease clauses).
* **Multi-Version Negotiation**: Both parties can propose revisions. Every revision snapshots into immutable version records (`ContractVersion`).
* **Visual Line/Word Diff Engine**: Developed with **zero paid dependencies**—a custom deterministic Diff Engine in both JavaScript (`contractDiffEngine.js`) and PHP (`ContractDiffService.php`) compares versions, highlighting additions (emerald badge) and deletions (rose badge) alongside financial delta pills (e.g., `Rent: 850,000 Ks → 800,000 Ks (-50,000 Ks)`).
* **Dual Digital Signatures**: Timestamped cryptographic digital signatures from both parties activate the contract, automatically updating the listing status to `rented`.

### 3. 💳 Automated Rent Ledger, Myanmar Payment Proofs & Digital Receipts
* **Monthly Billing Schedule Generator**: Activating a lease automatically populates a monthly rent payment ledger (`RentPayment`) across the duration of the agreement.
* **Myanmar Mobile Payment Proofs**: Tenants upload KBZPay or WavePay transaction screenshots with transaction reference numbers.
* **Owner Verification & Digital Receipts**: Owners review submitted payment slips in their Rent Management Hub and approve or reject them. Upon approval, a tamper-proof digital receipt (`REC-2026-XXXX`) is issued.
* **Contract Expiry Countdown**: Live status indicators alert both parties when a contract is 30, 15, or 7 days away from expiration.

### 4. 📢 Zero-Cost Multi-Channel Reminder Engine (Telegram + In-App)
* **Automated Payment & Overdue Alerts**: A background scheduled command (`php artisan propdirect:send-reminders`) scans the ledger daily, alerting tenants 3 days before rent is due and notifying owners when payments become overdue.
* **Official Telegram Bot API Integration**: Directly connects to Telegram's Bot API (`sendMessage`) when `TELEGRAM_BOT_TOKEN` is configured.
* **In-App Reminder Dispatch Log**: In local demo environments without live tokens, the system gracefully logs outbound reminder payloads into `reminder_logs`, allowing portfolio evaluators and interviewers to inspect exact notification copies on-screen.

### 5. ⚖️ Verified Independent Legal Verification Network
* **Licensed Advocates (တရားလွှတ်တော်ရှေ့နေ)**: Real estate transactions and direct sales can incorporate title deed verification, grant checks, and contract witnessing.
* **Direct Lawyer Consultation Inquiries**: Seekers or buyers can book verified legal advocates directly, upload deed scans, and track legal consultation status.

### 6. 🎨 Kravio-Inspired SaaS UI/UX & Dual-Language Engine
* **Kravio Sidebar Layout**: Collapsible modern navigation sidebar with role-tailored menus and high-contrast Light/Dark mode themes (`bg-white` / `dark:bg-zinc-900`).
* **Public Website vs. Authenticated Dashboard Separation**: Public guests enjoy an uncluttered top navigation bar (`PublicNavbar.jsx`), while authenticated users access the rich sidebar dashboard.
* **Bilingual English & Myanmar (Unicode/Zawgyi)**: Powered by `MyanmarFontService.php`, user inputs in older Zawgyi fonts are automatically detected and normalized into standard Unicode.
* **Custom SVG Vector Logo**: Clean, modern architectural brand mark integrated with key/node geometry.
* **⚡ 1-Click Portfolio Demo Role Switcher**: A floating bottom-right drawer allows recruiters and interviewers to seamlessly switch between Admin, Owner, Seeker, and Lawyer sessions with a single click!

---

## 👥 Demo Credentials & Separation of Duties

| Role | Name | Email | Password | Special Permissions & Separation of Duties |
| :--- | :--- | :--- | :--- | :--- |
| **Platform Auditor (Admin)** | Admin Regulator | `admin@propdirect.com` | `password` | **Secondary Password: `admin1234`**.<br>Platform regulator only: audits transactions, reviews KYC queues, handles disputes. Cannot post listings, sign contracts, or view non-disputed private chats. |
| **Verified Owner** | Daw Hlaing Moe | `owner@propdirect.com` | `password` | Verified badge (`is_verified_owner: true`). Manages properties, reviews viewing requests, authors lease contracts, approves rent payment slips. |
| **Tenant & Seeker** | Ko Kyaw Swar | `seeker@propdirect.com` | `password` | Profile complete (`is_profile_complete: true`). Active contract `CNT-2026-001`, active rent ledger, viewing requests, and lawyer bookings. |
| **Licensed Advocate** | Daw Mya Mya | `lawyer1@propdirect.com` | `password` | Approved advocate profile (`LL.B, D.B.L`). Reviews legal inquiries, quotes consultation fees, conducts property title verifications. |

> [!TIP]
> **Instant 1-Click Demo Switcher**: When running the app, click the floating **"⚡ Demo Role Switcher"** widget in the bottom-right corner to instantly jump into any of the 4 accounts without typing passwords!

---

## 💻 Tech Stack & Zero-Paid-Dependency Architecture

* **Backend**: Laravel 11.x, PHP 8.2+, Eloquent ORM, SQLite / MySQL / PostgreSQL.
* **Frontend**: React 19, Inertia.js v2 (SPA architecture without client-side routing drift), Tailwind CSS v3.
* **Icons**: Lucide React.
* **Diff Engine**: Pure deterministic JS (`resources/js/utils/contractDiffEngine.js`) and PHP (`app/Services/ContractDiffService.php`).
* **Telegram Integration**: Built-in Laravel `Http` client communicating with `api.telegram.org`.
* **Myanmar Text Normalization**: Built-in regex rule-set in `app/Services/MyanmarFontService.php`.

---

## ⚙️ Installation & Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/propdirect.git
cd propdirect
```

### 2. Install Dependencies
```bash
composer install
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
php artisan key:generate
```
*(Optional) To test live Telegram notifications, set your bot credentials in `.env`:*
```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_BOT_USERNAME=your_bot_username
```

### 4. Database Setup & Seeding
```bash
php artisan migrate:fresh --seed
```
*The database seeder automatically seeds:*
* Verified and pending properties across prime Yangon townships (Sanchaung, Bahan, Yankin, Kamayut, Dagon).
* Active contract `CNT-2026-001` attached to `seeker@propdirect.com` with 3 revision versions and 4 monthly rent billing rows.
* Sample viewing requests, private P2P chat threads, and a pre-configured dispute for admin audit demonstration.
* Verified advocate profiles and legal consultation inquiries.

### 5. Build Assets & Start Local Server
```bash
npm run build
# Or run dev mode with hot reload:
# npm run dev
```

Start Laravel development server:
```bash
php artisan serve
```
Open your browser at [http://127.0.0.1:8000](http://127.0.0.1:8000).

---

## 🧪 Comprehensive Automated Test Suite

PropDirect features 100% passing automated test coverage across all core business modules and security gates:

```bash
php artisan test
```

### Feature Test Suite Breakdown:
* `Phase25AdminDashboardAndSecurityTest`: Admin secondary password gate, separation of duties, user blocking.
* `Phase2PropertyMarketplaceTest`: Anti-broker marketplace, search filters, dimension presets, tolerance queries.
* `Phase2LawyerTest`: Lawyer verification flow, directory search, legal consultation booking.
* `OwnerVerificationTest`: Seeker-to-Owner KYC submission, admin approval, and rejection workflows.
* `Phase3ViewingAndLawyerBookingTest`: Viewing schedule proposals, reschedule acceptance, automatic contact unlock, and P2P messaging.
* `Phase4ContractDiffTrackerTest`: Contract generation, multi-version negotiation, deterministic diff calculations, and digital signatures.
* `Phase5RentAndRemindersTest`: Automated billing generation, KBZPay/WavePay proof upload, owner approval, receipt generation, and reminder dispatch.
* `Phase6PortfolioPolishTest`: P2P chat privacy shield (`is_disputed`), Seeker rent ledger continuity, 1-click demo switcher, and role-adaptive dashboards.

---

## 🛡️ License

The PropDirect platform is open-source software licensed under the [MIT license](LICENSE).
