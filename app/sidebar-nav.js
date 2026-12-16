// ============================================================================
// SIDEBAR-NAV.JS — Shared sidebar, menu button, theme switch, notifications
// Builds the sidebar on every signed-in page so all pages stay identical.
// ============================================================================

const ICONS = {
    menu:     '<path d="M4 7h16M4 12h16M4 17h16"/>',
    home:     '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    bell:     '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    sun:      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon:     '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    chevron:  '<path d="m9 18 6-6-6-6"/>',
    close:    '<path d="M18 6 6 18M6 6l12 12"/>'
};

function icon(name, extraClass = '') {
    return `<svg class="icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

document.addEventListener('DOMContentLoaded', () => {
    // Detect current page by DOM so it works where .html is stripped from URLs
    const page = document.querySelector('.lab-grid') ? 'dashboard'
        : document.querySelector('.mail-container') ? 'mail'
        : document.querySelector('.settings-page') ? 'settings'
        : document.querySelector('.profile-container') ? 'profile'
        : document.querySelector('.lab-header') ? 'laboratory'
        : '';
    if (page) document.body.setAttribute('data-page', page);

    buildSidebar(page);
    initializeSidebar();
    initializeMailButton();
});

function buildSidebar(page) {
    const nav = document.querySelector('.dash-nav nav');
    if (!nav) return;

    const email = localStorage.getItem('fsh_user_email') || '';
    const role  = localStorage.getItem('fsh_user_role') || '';
    const name  = email.split('@')[0] || 'Account';
    const initials = name.split(/[._-]/).filter(Boolean).slice(0, 2).map(part => part[0]).join('') || name[0];
    const current = target => page === target ? ' aria-current="page"' : '';

    nav.setAttribute('aria-label', 'Main');
    nav.innerHTML = `
        <div class="sidebar">
            <div class="sidebar-top">
                <button type="button" class="sidebar-close" aria-label="Close menu">${icon('close')}</button>
                <a class="sidebar-brand" href="dashboard.html">
                    <img class="sidebar-logo" src="../public/fsh_logo_colored.png" alt="">
                    <span>FSH Lab<br>Scheduler</span>
                </a>
            </div>
            <ul class="sidebar-links">
                <li><a class="sidebar-link" href="dashboard.html"${current('dashboard')}>${icon('home')}Dashboard</a></li>
                <li><a class="sidebar-link" href="mail.html"${current('mail')}>${icon('bell')}Notifications<span class="notification-badge"></span></a></li>
                <li><a class="sidebar-link" href="settings.html"${current('settings')}>${icon('settings')}Settings</a></li>
            </ul>
            <div class="sidebar-footer">
                <button type="button" class="sidebar-theme">
                    ${icon('sun', 'icon-sun')}${icon('moon', 'icon-moon')}
                    <span class="sidebar-theme-label">Dark mode</span>
                    <span class="theme-switch" aria-hidden="true"></span>
                </button>
                <a class="sidebar-profile" href="profile.html"${current('profile')}>
                    <span class="sidebar-avatar" aria-hidden="true"></span>
                    <span class="sidebar-profile-text">
                        <strong></strong>
                        <small></small>
                    </span>
                    ${icon('chevron', 'icon-chevron')}
                </a>
            </div>
        </div>`;
    // textContent keeps user-provided values out of the HTML parser
    nav.querySelector('.sidebar-avatar').textContent = initials;
    nav.querySelector('.sidebar-profile-text strong').textContent = name;
    nav.querySelector('.sidebar-profile-text small').textContent = role;

    const themeButton = nav.querySelector('.sidebar-theme');
    themeButton.addEventListener('click', toggleTheme);
    const syncTheme = () => themeButton.setAttribute('aria-pressed', String(window.fshTheme?.current() === 'dark'));
    window.addEventListener('fsh-theme-change', syncTheme);
    syncTheme();
}

function initializeSidebar() {
    const dashNav = document.querySelector('.dash-nav');
    if (!dashNav) return;

    const menuToggle = document.createElement('button');
    menuToggle.type = 'button';
    menuToggle.className = 'menu-toggle';
    menuToggle.setAttribute('aria-label', 'Open menu');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = icon('menu');

    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';

    const container = document.querySelector('.dashboard-container') || document.body;
    container.insertBefore(menuToggle, container.firstChild);
    document.body.insertBefore(overlay, document.body.firstChild);

    function setOpen(open, fromKeyboard = false) {
        dashNav.classList.toggle('active', open);
        overlay.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
        menuToggle.classList.toggle('active', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        // Move focus in only for keyboard users; pointer users get no stray focus ring
        if (open && fromKeyboard) dashNav.querySelector('.sidebar-link')?.focus({ preventScroll: true });
        else if (dashNav.contains(document.activeElement)) menuToggle.focus({ preventScroll: true });
    }

    menuToggle.addEventListener('click', e => setOpen(!dashNav.classList.contains('active'), e.detail === 0));
    overlay.addEventListener('click', () => setOpen(false));
    dashNav.querySelector('.sidebar-close')?.addEventListener('click', () => setOpen(false));
    dashNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    // Back/forward cache can restore the page with the menu still open
    window.addEventListener('pageshow', e => { if (e.persisted) setOpen(false); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && dashNav.classList.contains('active')) setOpen(false);
    });
}

function toggleTheme() {
    window.fshTheme?.set(window.fshTheme.current() === 'dark' ? 'light' : 'dark');
}

window.toggleTheme = toggleTheme;

// Notifications button on the dashboard header
function initializeMailButton() {
    if (!document.querySelector('.lab-grid')) return;

    const mailButton = document.createElement('a');
    mailButton.href = 'mail.html';
    mailButton.className = 'mail-button';
    mailButton.setAttribute('aria-label', 'Notifications');
    mailButton.title = 'Notifications';
    mailButton.innerHTML = `${icon('bell')}<span class="notification-badge" id="notification-badge"></span>`;
    document.body.insertBefore(mailButton, document.body.firstChild);
}
