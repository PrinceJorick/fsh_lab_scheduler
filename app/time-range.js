// Custom reservation ranges: "09:30 AM - 11:00 AM", 30-minute steps,
// 7:00 AM to 6:00 PM, never across the 12:00-1:00 PM lunch break.
// The server (backend/worker.js) applies the same rules.
(function () {
    const START = 7 * 60, END = 18 * 60, STEP = 30, BREAK = [12 * 60, 13 * 60];

    function fmt(min) {
        const h = Math.floor(min / 60), m = min % 60;
        return `${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    }

    function parseTime(text) {
        const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(text).trim());
        if (!m) return NaN;
        return ((Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]);
    }

    function parse(slot) {
        const [a, b] = String(slot || '').split(' - ');
        const s = parseTime(a || ''), e = parseTime(b || '');
        return Number.isFinite(s) && Number.isFinite(e) ? [s, e] : null;
    }

    const format = (s, e) => `${fmt(s)} - ${fmt(e)}`;
    const crossesBreak = (s, e) => s < BREAK[1] && BREAK[0] < e;

    function overlaps(a, b) {
        const x = parse(a), y = parse(b);
        return !!x && !!y && x[0] < y[1] && y[0] < x[1];
    }

    function valid(slot) {
        const r = parse(slot);
        return !!r && r[0] >= START && r[1] <= END && r[0] < r[1]
            && r[0] % STEP === 0 && r[1] % STEP === 0 && !crossesBreak(r[0], r[1]);
    }

    // "9:30 AM" (no leading zero) for display
    const label = min => fmt(min).replace(/^0/, '');

    function duration(s, e) {
        const h = Math.floor((e - s) / 60), m = (e - s) % 60;
        return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
    }

    // Start-of-step minutes that can be booked (lunch excluded)
    function steps() {
        const out = [];
        for (let m = START; m < END; m += STEP) if (!crossesBreak(m, m + STEP)) out.push(m);
        return out;
    }

    // Two <select>s for edit forms; read back with readSelects(prefix)
    function selectsHtml(prefix, slot, attrs = '') {
        const r = parse(slot) || [];
        const starts = steps();
        const ends = starts.map(m => m + STEP);
        const opts = (list, sel) => list.map(m => `<option value="${m}" ${m === sel ? 'selected' : ''}>${label(m)}</option>`).join('');
        return `<div class="time-range-selects">
            <select id="${prefix}-start" aria-label="Start time" required ${attrs}>${opts(starts, r[0])}</select>
            <span aria-hidden="true">to</span>
            <select id="${prefix}-end" aria-label="End time" required ${attrs}>${opts(ends, r[1])}</select>
        </div>`;
    }

    function readSelects(prefix) {
        const s = Number(document.getElementById(`${prefix}-start`)?.value);
        const e = Number(document.getElementById(`${prefix}-end`)?.value);
        return format(s, e);
    }

    window.fshTime = { START, END, STEP, BREAK, fmt, label, parse, format, overlaps, valid, duration, steps, crossesBreak, selectsHtml, readSelects };
})();
