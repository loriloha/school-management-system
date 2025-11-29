<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (!$user) {
            
            return redirect()->route('login');
        }

       

        $userRole = trim(strtolower($user->role));
        $allowedRoles = array_map(fn($role) => trim(strtolower($role)), $roles);

        if (!in_array($userRole, $allowedRoles)) {
           
            abort(403, "Unauthorized Action. Your role: {$userRole}, Required: " . implode(', ', $allowedRoles));
        }

        return $next($request);
    }
}