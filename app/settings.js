// ============================================================================
// SETTINGS.JS — Appearance and browser notification preferences
// Session guard and logout() come from profile.js.
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    setupAppearance();
    refreshPushState();
});

function setupAppearance() {
    const radios = document.querySelectorAll('input[name="theme"]');
    const sync = () => {
        const value = window.fshTheme?.isAutomatic() ? 'device' : window.fshTheme?.current();
        radios.forEach(radio => { radio.checked = radio.value === value; });
    };
    radios.forEach(radio => radio.addEventListener('change', () => {
        if (radio.value === 'device') window.fshTheme?.useDevice();
        else window.fshTheme?.set(radio.value);
    }));
    window.addEventListener('fsh-theme-change', sync);
    sync();
}

async function refreshPushState() {
    const status = document.getElementById('push-status');
    const button = document.getElementById('push-button');
    if (!status || !button) return;

    const setState = (html, label, action) => {
        status.innerHTML = html;
        button.hidden = !label;
        button.disabled = false;
        if (label) {
            button.textContent = label;
            button.onclick = async () => {
                button.disabled = true;
                await action();
                refreshPushState();
            };
        }
    };

    if (window.fshDemo?.active()) {
        setState('Notifications need a live account.', 'Unavailable in demo', () => {});
        button.disabled = true;
        return;
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setState('This browser does not support notifications.');
        return;
    }
    if (Notification.permission === 'denied') {
        setState('Blocked. Allow notifications for this site in your browser settings.');
        return;
    }

    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription && Notification.permission === 'granted') {
        setState('<strong>On</strong> for this device.', 'Turn off', unsubscribePushNotifications);
    } else {
        setState('<strong>Off</strong> for this device.', 'Turn on', initPushNotifications);
    }
}
