<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAccountIsActive
{
    /**
     * Handle an incoming request.
     *
     * Ensures that if an authenticated user's account is deactivated:
     * - Immediate rejection of authenticated requests
     * - Invalidation of the existing session
     * - Redirection to the login page with an appropriate error message
     * - Prevention of any protected routes and actions
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $user = Auth::user();

            // Refresh user from database to ensure up-to-the-second status check
            if ($user && ! $user->fresh()?->is_active) {
                Auth::guard('web')->logout();

                $request->session()->invalidate();
                $request->session()->regenerateToken();

                if ($request->wantsJson() || $request->header('X-Inertia')) {
                    return redirect()->route('login')->withErrors([
                        'email' => 'This account has been deactivated. Please contact an administrator.',
                    ]);
                }

                return redirect()->route('login')->withErrors([
                    'email' => 'This account has been deactivated. Please contact an administrator.',
                ]);
            }
        }

        return $next($request);
    }
}
