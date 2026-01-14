// DOM elements
const extensionToggle = document.getElementById('extensionToggle');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const footerText = document.getElementById('footerText');

// Auth elements
const authSection = document.getElementById('authSection');
const mainSection = document.getElementById('mainSection');
const subscriptionKeyInput = document.getElementById('subscriptionKey');
const verifyKeyBtn = document.getElementById('verifyKeyBtn');
const logoutBtn = document.getElementById('logoutBtn');
const randomizeBtn = document.getElementById('randomizeBtn');

// Feedback buttons
const statusValidBtn = document.getElementById('statusValid');
const statusExpiredBtn = document.getElementById('statusExpired');
const statusLockedBtn = document.getElementById('statusLocked');
const statusPaymentBtn = document.getElementById('statusPayment');

// History modal elements
const historyModal = document.getElementById('historyModal');
const historyBtn = document.getElementById('historyBtn');
const closeHistoryBtn = document.getElementById('closeHistoryBtn');
const historyList = document.getElementById('historyList');

// Update overlay elements
const updateOverlay = document.getElementById('updateOverlay');
const currentVersionSpan = document.getElementById('currentVersion');
const latestVersionSpan = document.getElementById('latestVersion');


// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  
    checkAuthentication();
    setupEventListeners();
});

// Check Authentication & State
function checkAuthentication() {
    chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
        if (response?.isAuthenticated) {
            showMainUI(response.subscriptionKey || 'Active');
            updateUI(response);
            
            // Start countdown if userCode exists
            chrome.storage.local.get(['userCode'], (data) => {
                if (data.userCode) {
                    startCountdown(data.userCode);
                }
            });
        } else {
            showAuthUI();
        }
    });
}

let countdownInterval;

async function startCountdown(voucherCode) {
    if (countdownInterval) clearInterval(countdownInterval);
    
    const countdownContainer = document.getElementById('countdownContainer');
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minsEl = document.getElementById('minutes');
    const secsEl = document.getElementById('seconds');

    if (!countdownContainer) return;

    // Show immediately if we have cached expiry
    chrome.storage.local.get([`expiry_${voucherCode}`], (res) => {
        if (res[`expiry_${voucherCode}`]) {
            renderTimer(res[`expiry_${voucherCode}`]);
        }
    });

    function renderTimer(expiryTime) {
        const now = new Date().getTime();
        const distance = expiryTime - now;

        if (distance < 0) {
            clearInterval(countdownInterval);
            countdownContainer.style.display = 'none';
            return;
        }

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);

        if (daysEl) daysEl.textContent = d.toString().padStart(2, '0');
        if (hoursEl) hoursEl.textContent = h.toString().padStart(2, '0');
        if (minsEl) minsEl.textContent = m.toString().padStart(2, '0');
        if (secsEl) secsEl.textContent = s.toString().padStart(2, '0');
        
        countdownContainer.style.display = 'block';
    }

    // Initial check
    const update = async () => {
        try {
            const data = await window.supabaseRequest(
                `user_codes?code=eq.${encodeURIComponent(voucherCode)}&select=expires_at`,
                { method: 'GET' }
            );

            if (data && data.length > 0 && data[0].expires_at) {
                const expiryStr = data[0].expires_at;
                if (!expiryStr) {
                    countdownContainer.style.display = 'none';
                    return;
                }

                const expiry = new Date(expiryStr).getTime();
                chrome.storage.local.set({ [`expiry_${voucherCode}`]: expiry });
                
                renderTimer(expiry);
                countdownInterval = setInterval(() => renderTimer(expiry), 1000);
            } else {
                countdownContainer.style.display = 'none';
            }
        } catch (e) {
            console.error('Countdown error:', e);
            if (countdownContainer) countdownContainer.style.display = 'none';
        }
    };

    update();
}

// Setup event listeners
function setupEventListeners() {
    // Extension toggle
    if (extensionToggle) {
        extensionToggle.addEventListener('change', (e) => {
            const enabled = e.target.checked;
            chrome.runtime.sendMessage({ action: 'toggleExtension', enabled }, (response) => {
                if (response?.success) updateStatusIndicator(enabled);
            });
        });
    }

    // Authentication Logic
    if (verifyKeyBtn) {
        verifyKeyBtn.addEventListener('click', () => {
            const key = subscriptionKeyInput.value.trim();
            if (!key) return showStatus('Enter a key', 'error');

            verifyKeyBtn.disabled = true;
            verifyKeyBtn.textContent = 'Verifying...';

            chrome.runtime.sendMessage({ action: 'verifyKey', key }, (res) => {
                verifyKeyBtn.disabled = false;
                verifyKeyBtn.textContent = 'Activate Extension';
                if (res.success) {
                    showMainUI(key);
                    showStatus('Key Activated!', 'success');
                    // Store userCode and start countdown
                    chrome.storage.local.set({ userCode: key }, () => {
                        startCountdown(key);
                    });
                } else {
                    showStatus(res.error || 'Failed', 'error');
                }
            });
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (!confirm('Logout?')) return;
            chrome.runtime.sendMessage({ action: 'logout' }, () => {
                if (countdownInterval) clearInterval(countdownInterval);
                const container = document.getElementById('countdownContainer');
                if (container) container.style.display = 'none';
                showAuthUI();
            });
        });
    }

    // Randomize Account Logic
    if (randomizeBtn) {
        randomizeBtn.addEventListener('click', () => {
            randomizeBtn.disabled = true;
            randomizeBtn.textContent = 'Finding account...';

            chrome.runtime.sendMessage({ action: 'randomizeAccount' }, (res) => {
                randomizeBtn.disabled = false;
                randomizeBtn.textContent = '🎲 Randomize Account';

                if (res && res.success) {
                    showStatus('New account activated! 🎉', 'success');
                } else {
                    showStatus(res.error || 'Failed to randomize', 'error');
                }
            });
        });
    }

    // History Modal Logic
    if (historyBtn) {
        historyBtn.addEventListener('click', () => {
            historyModal.style.display = 'flex';
            loadHistory();
        });
    }

    if (closeHistoryBtn) {
        closeHistoryBtn.addEventListener('click', () => {
            historyModal.style.display = 'none';
        });
    }

    // Close modal on background click
    if (historyModal) {
        historyModal.addEventListener('click', (e) => {
            if (e.target === historyModal) {
                historyModal.style.display = 'none';
            }
        });
    }

    // Feedback Logic
    if (statusValidBtn) statusValidBtn.addEventListener('click', () => showStatus('Recorded!', 'success'));
    if (statusExpiredBtn) statusExpiredBtn.addEventListener('click', () => showStatus('Recorded!', 'success'));
    if (statusLockedBtn) statusLockedBtn.addEventListener('click', () => showStatus('Recorded!', 'success'));
    if (statusPaymentBtn) statusPaymentBtn.addEventListener('click', () => showStatus('Recorded!', 'success'));
}


function showAuthUI() {
    if (authSection) authSection.style.display = 'block';
    if (mainSection) mainSection.style.display = 'none';
}

function showMainUI(key) {
    if (authSection) authSection.style.display = 'none';
    if (mainSection) {
        mainSection.style.display = 'block';
        // Use a small delay to ensure DOM is ready and styles applied
        setTimeout(() => {
            chrome.storage.local.get(['userCode'], (data) => {
                if (data.userCode) {
                    startCountdown(data.userCode);
                } else if (key) {
                    // Fallback to the key passed to showMainUI
                    startCountdown(key);
                }
            });
        }, 50);
    }
}

// Load account history
function loadHistory() {
    if (!historyList) return;
    historyList.innerHTML = '<p class="loading-text">Loading...</p>';

    chrome.runtime.sendMessage({ action: 'getAccountHistory' }, (res) => {
        if (!res || !res.success) {
            historyList.innerHTML = '<p class="empty-text">Failed to load history</p>';
            return;
        }

        const history = res.history || [];
        const currentId = res.currentAccountId;

        if (history.length === 0) {
            historyList.innerHTML = '<p class="empty-text">No history yet</p>';
            return;
        }

        historyList.innerHTML = history.map((id, index) => {
            const isCurrent = id === currentId;
            // Simple mask: e.g. "abc***@mail.com"
            let shortId = id;
            if (id.includes('@')) {
                const [u, d] = id.split('@');
                shortId = (u.length > 3 ? u.substring(0, 3) : u) + '****@' + d;
            } else if (id.length > 20) {
                shortId = id.substring(0, 20) + '...';
            }

            return `
                <div class="history-item ${isCurrent ? 'current' : ''}">
                    <span class="history-index">#${index + 1}</span>
                    <span class="history-id">${shortId}</span>
                    ${isCurrent ? '<span class="current-badge">Active</span>' : ''}
                </div>
            `;
        }).join('');
    });
}

function showStatus(msg, type) {
    if (!footerText) return;
    footerText.textContent = msg;
    footerText.style.color = type === 'error' ? '#ef4444' : '#10b981';
    setTimeout(() => {
        footerText.textContent = 'Ready';
        footerText.style.color = '#64748b';
    }, 3000);
}

function updateUI(status) {
    if (extensionToggle) extensionToggle.checked = status.extensionEnabled;
    updateStatusIndicator(status.extensionEnabled);
}

function updateStatusIndicator(enabled) {
    if (statusDot) statusDot.className = `status-dot ${enabled ? 'active' : 'inactive'}`;
    if (statusText) statusText.textContent = enabled ? 'Active' : 'Disabled';
}
