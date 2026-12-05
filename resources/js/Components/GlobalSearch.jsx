import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { useTranslation } from '../hooks/useTranslation';

export default function GlobalSearch() {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({});
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    // Keyboard shortcut (Ctrl+K or Cmd+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
                setIsOpen(true);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search
    useEffect(() => {
        if (!query || query.trim().length < 2) {
            setResults({});
            setTotalCount(0);
            setLoading(false);
            return;
        }

        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`/search/query?q=${encodeURIComponent(query.trim())}`, {
                    headers: {
                        'Accept': 'application/json',
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    setResults(data.results || {});
                    setTotalCount(data.total_count || 0);
                    setIsOpen(true);
                }
            } catch (err) {
                console.error('Search error:', err);
            } finally {
                setLoading(false);
            }
        }, 250);

        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (url) => {
        setIsOpen(false);
        setQuery('');
        router.visit(url);
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Employees':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                );
            case 'Households':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                );
            case 'Payments':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                );
            case 'Deposits':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                    </svg>
                );
            case 'Collections':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1" />
                    </svg>
                );
            case 'Vehicles':
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-4 h-4 text-[#14532D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                );
        }
    };

    return (
        <div ref={containerRef} className="relative w-full max-w-md">
            {/* Input field */}
            <div className="relative flex items-center">
                <svg
                    className="w-4 h-4 text-[#6B7280] absolute left-3 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>

                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
                    placeholder={t('search.placeholder', 'Search records... (Ctrl+K)')}
                    className="w-full pl-9 pr-14 py-1.5 bg-[#F1F5F0] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition"
                />

                <div className="absolute right-2.5 flex items-center gap-1">
                    {loading ? (
                        <svg className="animate-spin h-3.5 w-3.5 text-[#6B7280]" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : (
                        <kbd className="hidden sm:inline-block text-[10px] uppercase font-bold text-[#9CA3AF] bg-[#E2EBE2] px-1.5 py-0.5 rounded border border-[#D5DED5]">
                            ⌘K
                        </kbd>
                    )}
                </div>
            </div>

            {/* Results Dropdown */}
            {isOpen && query.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E3E9E3] rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto divide-y divide-[#E7EFE7]">
                    {totalCount > 0 ? (
                        Object.entries(results).map(([category, items]) => (
                            <div key={category} className="p-2">
                                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center justify-between">
                                    <span>{category}</span>
                                    <span className="text-[10px] text-[#9CA3AF]">{items.length}</span>
                                </div>
                                <div className="space-y-0.5 mt-0.5">
                                    {items.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => handleSelect(item.url)}
                                            className="w-full text-left flex items-center justify-between p-2 rounded-lg hover:bg-[#F1F5F0] transition group cursor-pointer"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-6 h-6 rounded-md bg-[#E7EFE7] border border-[#D5DED5] flex items-center justify-center shrink-0">
                                                    {getCategoryIcon(item.category)}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-[#1F2937] truncate group-hover:text-[#14532D]">
                                                        {item.title}
                                                    </div>
                                                    <div className="text-[11px] text-[#6B7280] truncate">
                                                        {item.subtitle}
                                                    </div>
                                                </div>
                                            </div>

                                            {item.badge && (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5] shrink-0 ml-2">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-6 text-center text-xs text-[#6B7280]">
                            {loading ? (
                                <p>{t('search.searching', 'Searching Baheza records...')}</p>
                            ) : (
                                <p>{t('search.no_results', 'No records found matching your search query.')}</p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
