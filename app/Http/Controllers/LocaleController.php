<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LocaleController extends Controller
{
    /**
     * Switch application language between English ('en') and Kinyarwanda ('rw').
     */
    public function switch(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'string', 'in:en,rw'],
        ]);

        $locale = $validated['locale'];

        session(['locale' => $locale]);

        if ($user = $request->user()) {
            $user->locale = $locale;
            $user->save();
        }

        return back()->with('success', $locale === 'rw' ? 'Ururimi rwahinduwe mu Kinyarwanda.' : 'Language switched to English.');
    }
}
