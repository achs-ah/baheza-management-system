import { usePage } from '@inertiajs/react';
import en from '../lang/en.json';
import rw from '../lang/rw.json';

const dictionaries = { en, rw };

function resolveKey(dict, key) {
    const parts = key.split('.');
    let current = dict;
    for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
            current = current[part];
        } else {
            return undefined;
        }
    }
    return current;
}

/**
 * Custom hook for language translation in Baheza BMS (defaults to Kinyarwanda).
 */
export function useTranslation() {
    const { locale = 'rw' } = usePage().props;
    const currentDict = dictionaries[locale] || dictionaries.rw;

    const t = (key, fallback = '') => {
        if (!key) return '';
        const val = resolveKey(currentDict, key);
        if (typeof val === 'string') return val;

        const rwVal = resolveKey(dictionaries.rw, key);
        if (typeof rwVal === 'string') return rwVal;

        const enVal = resolveKey(dictionaries.en, key);
        if (typeof enVal === 'string') return enVal;

        return fallback || key;
    };

    const tRaw = (key, fallback = null) => {
        if (!key) return fallback;
        const val = resolveKey(currentDict, key);
        if (val !== undefined) return val;
        const rwVal = resolveKey(dictionaries.rw, key);
        return rwVal !== undefined ? rwVal : fallback;
    };

    return { t, tRaw, locale };
}

export default useTranslation;
