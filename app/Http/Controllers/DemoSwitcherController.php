<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DemoSwitcherController extends Controller
{
    /**
     * Switch logged-in user to any of the 4 demo portfolio roles instantly.
     */
    public function switchRole(Request $request): RedirectResponse
    {
        // Only allowed in non-production or when DEMO_MODE is true
        if (config('app.env') === 'production' && ! env('DEMO_MODE', true)) {
            abort(403, 'Demo role switcher is disabled in production environment.');
        }

        $validated = $request->validate([
            'role' => ['required', 'string', 'in:admin,owner,seeker,lawyer'],
        ]);

        $roleEmailMap = [
            'admin' => 'admin@propdirect.com',
            'owner' => 'owner@propdirect.com',
            'seeker' => 'seeker@propdirect.com',
            'lawyer' => 'lawyer1@propdirect.com',
        ];

        $targetEmail = $roleEmailMap[$validated['role']];
        $user = User::where('email', $targetEmail)->first();

        if (! $user) {
            // Fallback to first user matching role if specific email missing
            $user = User::where('role', $validated['role'])->first();
        }

        if (! $user) {
            return back()->with('error', "No seeded demo user found for role '{$validated['role']}'. Please run database seeder.");
        }

        Auth::login($user);
        $request->session()->regenerate();

        // If switching to admin, automatically pre-authorize secondary session for frictionless demo evaluation
        if ($user->isAdmin()) {
            session(['admin_secondary_verified' => true]);
        }

        $roleNames = [
            'admin' => 'Platform Auditor (Admin)',
            'owner' => 'Verified Property Owner (Daw Hlaing Moe)',
            'seeker' => 'Tenant & Seeker (Ko Kyaw Swar)',
            'lawyer' => 'Licensed Advocate (Daw Mya Mya)',
        ];

        $targetName = $roleNames[$validated['role']] ?? ucfirst($validated['role']);

        // Check if redirect query or intended target
        $targetUrl = $request->input('redirect_to');
        if ($targetUrl && str_starts_with($targetUrl, '/')) {
            return redirect($targetUrl)->with('success', "Switched to demo role: {$targetName}");
        }

        if ($user->isLawyer()) {
            return redirect()->route('dashboard')->with('success', "Switched to demo role: {$targetName}");
        }

        return redirect()->route('dashboard')->with('success', "Switched to demo role: {$targetName}");
    }
}
