<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianCommunicationController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        $messages = []; // Get messages for the guardian
        $unreadCount = 0; // Count unread messages

        return inertia('School/Guardian/Messages/Index', [
            'messages' => $messages,
            'unreadCount' => $unreadCount,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'recipient_id' => 'required|exists:users,id',
            'subject' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        // Create message logic here

        return back()->with('success', 'Message sent successfully.');
    }

    public function show($messageId)
    {
        $user = Auth::user();

        $message = []; // Get specific message

        return inertia('School/Guardian/Messages/Show', [
            'message' => $message,
        ]);
    }
}
