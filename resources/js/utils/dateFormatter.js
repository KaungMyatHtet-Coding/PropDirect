/**
 * Format date cleanly for UI display (e.g. "05 Dec 2026").
 * Strips raw ISO timestamps like "2026-12-05T00:00:00.000000Z".
 */
export function formatDisplayDate(dateInput) {
    if (!dateInput) return '—';
    try {
        let clean = String(dateInput);
        if (clean.includes('T')) {
            clean = clean.split('T')[0];
        }

        const parts = clean.split('-');
        if (parts.length === 3) {
            const year = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const day = parseInt(parts[2], 10);
            const d = new Date(year, month, day);
            if (!isNaN(d.getTime())) {
                return d.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                });
            }
        }

        const fallback = new Date(dateInput);
        if (!isNaN(fallback.getTime())) {
            return fallback.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
        }

        return clean;
    } catch {
        return String(dateInput || '—');
    }
}

/**
 * Format datetime cleanly (e.g. "05 Dec 2026, 02:30 PM").
 */
export function formatDisplayDateTime(dateInput) {
    if (!dateInput) return '—';
    try {
        const d = new Date(dateInput);
        if (!isNaN(d.getTime())) {
            const dateStr = d.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
            const timeStr = d.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            });
            return `${dateStr}, ${timeStr}`;
        }
        return String(dateInput);
    } catch {
        return String(dateInput || '—');
    }
}
