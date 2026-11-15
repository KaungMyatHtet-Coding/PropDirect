<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use App\Models\User;
use App\Models\ViewingMessage;
use App\Models\ViewingRequest;
use App\Services\MyanmarFontService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ViewingMessageController extends Controller
{
    /**
     * Show chat thread for a viewing request.
     */
    public function show(Request $request, ViewingRequest $viewingRequest): Response
    {
        $user = $request->user();

        // Seeker, Owner, or Admin can view the chat
        abort_unless(
            $user->isAdmin() || $user->id === $viewingRequest->seeker_id || $user->id === $viewingRequest->owner_id,
            403,
            'You do not have access to this conversation.'
        );

        // Mark incoming messages as read only for genuine participants
        if (! $user->isAdmin()) {
            ViewingMessage::where('viewing_request_id', $viewingRequest->id)
                ->where('sender_id', '!=', $user->id)
                ->whereNull('read_at')
                ->update(['read_at' => now()]);
        }

        $viewingRequest->load([
            'property:id,slug,title,price,listing_type,township,images,address',
            'seeker:id,name,phone,avatar,role,occupation,nrc_number',
            'owner:id,name,phone,avatar,role,is_verified_owner',
            'disputedBy:id,name',
        ]);

        // Strict Admin Privacy Shield:
        // Admin cannot see messages unless conversation is disputed by a participant!
        if ($user->isAdmin() && ! $viewingRequest->is_disputed) {
            $viewingRequest->setRelation('messages', collect([]));
            $isPrivacyShielded = true;
        } else {
            $viewingRequest->load(['messages.sender:id,name,avatar,role']);
            $isPrivacyShielded = false;
        }

        return Inertia::render('Viewings/Show', [
            'viewing' => $viewingRequest,
            'isPrivacyShielded' => $isPrivacyShielded,
        ]);
    }

    /**
     * Flag or report a viewing request chat thread for administrator dispute resolution.
     */
    public function dispute(Request $request, ViewingRequest $viewingRequest): RedirectResponse
    {
        $user = $request->user();

        // Only participants can file a dispute
        abort_unless(
            $user->id === $viewingRequest->seeker_id || $user->id === $viewingRequest->owner_id,
            403,
            'Only participants may report a dispute for this conversation.'
        );

        $validated = $request->validate([
            'dispute_reason' => ['required', 'string', 'max:1000'],
        ]);

        $normalizedReason = MyanmarFontService::normalizeToUnicode($validated['dispute_reason']);

        $viewingRequest->update([
            'is_disputed' => true,
            'dispute_reason' => $normalizedReason,
            'disputed_by' => $user->id,
            'disputed_at' => now(),
        ]);

        // Notify Admins
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            AppNotification::create([
                'user_id' => $admin->id,
                'title' => '⚠️ Viewing Dispute Reported',
                'message' => "Dispute reported on viewing #{$viewingRequest->id} ('{$viewingRequest->property->title}') by {$user->name}. Reason: " . Str::limit($normalizedReason, 80),
                'type' => 'viewing_dispute',
                'action_url' => route('viewing.show', $viewingRequest->id),
            ]);
        }

        return back()->with('success', 'Dispute report submitted. Platform administrators have been notified and granted regulatory transcript access.');
    }

    /**
     * Post a new message in the viewing chat thread.
     */
    public function store(Request $request, ViewingRequest $viewingRequest): RedirectResponse
    {
        $user = $request->user();

        // Only participants can post messages (admin is read-only auditor)
        abort_unless(
            $user->id === $viewingRequest->seeker_id || $user->id === $viewingRequest->owner_id,
            403,
            'Only participants may send messages in this thread.'
        );

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $normalized = MyanmarFontService::normalizeToUnicode($validated['message']);

        $message = ViewingMessage::create([
            'viewing_request_id' => $viewingRequest->id,
            'sender_id' => $user->id,
            'message' => $normalized,
        ]);

        // Notify other participant
        $recipientId = $user->id === $viewingRequest->seeker_id ? $viewingRequest->owner_id : $viewingRequest->seeker_id;

        AppNotification::create([
            'user_id' => $recipientId,
            'title' => "New Message from {$user->name}",
            'message' => Str::limit($normalized, 100),
            'type' => 'viewing_message',
            'action_url' => route('viewing.show', $viewingRequest->id),
        ]);

        return back()->with('success', 'Message sent.');
    }
}
