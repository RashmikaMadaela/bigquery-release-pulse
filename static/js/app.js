// Application State
let allUpdates = [];
let currentFilter = 'All';
let searchQuery = '';
let activeTweetLink = '';

// DOM Elements
const notesGrid = document.getElementById('notes-grid');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const errorMessage = document.getElementById('error-message');
const emptyState = document.getElementById('empty-state');
const lastUpdatedText = document.getElementById('last-updated');
const btnRefresh = document.getElementById('btn-refresh');

// Stats Counters
const statTotal = document.getElementById('stat-total');
const statFeatures = document.getElementById('stat-features');
const statChanged = document.getElementById('stat-changed');
const statResolved = document.getElementById('stat-resolved');

// Modal Elements
const tweetModal = document.getElementById('tweet-modal');
const tweetTextarea = document.getElementById('tweet-textarea');
const charCount = document.getElementById('char-count');
const charRingFill = document.getElementById('char-ring-fill');
const previewTag = document.getElementById('preview-tag');
const previewDate = document.getElementById('preview-date');
const btnPublishTweet = document.getElementById('btn-publish-tweet');
const copyBtnText = document.getElementById('copy-btn-text');

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchReleaseNotes();
});

// Fetch API
async function fetchReleaseNotes() {
    // Show Loading state
    showLoading(true);
    
    try {
        const response = await fetch('/api/notes');
        const data = await response.json();
        
        if (data.success && data.updates) {
            allUpdates = data.updates;
            updateStats();
            renderNotes();
            
            // Update last checked time
            const now = new Date();
            lastUpdatedText.textContent = `Last checked: ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
            showError(false);
        } else {
            showError(true, data.error || 'Unknown error occurred while fetching updates.');
        }
    } catch (err) {
        showError(true, 'Network error. Could not connect to backend server.');
        console.error(err);
    } finally {
        showLoading(false);
    }
}

// Show/Hide Loading
function showLoading(isLoading) {
    if (isLoading) {
        loadingState.classList.remove('hidden');
        notesGrid.classList.add('hidden');
        emptyState.classList.add('hidden');
        errorState.classList.add('hidden');
        btnRefresh.classList.add('btn-loading');
    } else {
        loadingState.classList.add('hidden');
        btnRefresh.classList.remove('btn-loading');
    }
}

// Show/Hide Error
function showError(hasError, message = '') {
    if (hasError) {
        errorMessage.textContent = message;
        errorState.classList.remove('hidden');
        notesGrid.classList.add('hidden');
        emptyState.classList.add('hidden');
    } else {
        errorState.classList.add('hidden');
        notesGrid.classList.remove('hidden');
    }
}

// Update Stats Dashboard Counters
function updateStats() {
    statTotal.textContent = allUpdates.length;
    
    const featuresCount = allUpdates.filter(u => u.type === 'Feature').length;
    const changedCount = allUpdates.filter(u => u.type === 'Changed').length;
    const resolvedCount = allUpdates.filter(u => u.type === 'Resolved').length;
    
    statFeatures.textContent = featuresCount;
    statChanged.textContent = changedCount;
    statResolved.textContent = resolvedCount;
}

// Set Active Filter
function setFilter(filterType) {
    currentFilter = filterType;
    
    // Update Active states in Filter Tabs
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
        if (tab.getAttribute('data-type') === filterType) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // Update Active states in Stats Cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        if (card.getAttribute('data-filter') === filterType) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
    
    renderNotes();
}

// Handle Search Query Input
function handleSearch(val) {
    searchQuery = val.trim().toLowerCase();
    renderNotes();
}

// Render the grid of cards
function renderNotes() {
    // Filter updates
    let filtered = allUpdates;
    
    // Apply Category Filter
    if (currentFilter !== 'All') {
        filtered = filtered.filter(u => u.type === currentFilter);
    }
    
    // Apply Search Query Filter
    if (searchQuery) {
        filtered = filtered.filter(u => 
            u.text.toLowerCase().includes(searchQuery) || 
            u.type.toLowerCase().includes(searchQuery) ||
            u.date.toLowerCase().includes(searchQuery)
        );
    }
    
    // Clear grid
    notesGrid.innerHTML = '';
    
    if (filtered.length === 0) {
        notesGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    notesGrid.classList.remove('hidden');
    
    // Generate Cards
    filtered.forEach((note, index) => {
        const card = document.createElement('div');
        card.className = 'update-card';
        card.setAttribute('data-type', note.type);
        card.setAttribute('data-index', index);
        
        // Select matching icon class based on category
        const tagClass = `card-tag-${note.type.toLowerCase()}`;
        
        card.innerHTML = `
            <div class="card-header">
                <div class="card-meta">
                    <span class="card-tag ${tagClass}">${note.type}</span>
                    <span class="card-date">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        ${note.date}
                    </span>
                </div>
                <button class="card-share" title="Share update on X">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                </button>
            </div>
            <div class="card-body">
                ${note.html}
            </div>
            <div class="card-footer">
                <a href="${note.link}" target="_blank" rel="noopener noreferrer" class="card-link" onclick="event.stopPropagation();">
                    Original Release Notes
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                </a>
            </div>
        `;
        
        // Bind card click event to select card and open modal
        card.addEventListener('click', () => {
            document.querySelectorAll('.update-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            initTweetModal(note.date, note.type, note.text, note.link);
        });

        // Bind share button click event explicitly to avoid inline string escape issues
        const btnShare = card.querySelector('.card-share');
        btnShare.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.update-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            initTweetModal(note.date, note.type, note.text, note.link);
        });
        
        notesGrid.appendChild(card);
    });
}

// Generate the Twitter Draft Content intelligently
function generateTweetDraft(date, type, text, link) {
    const header = `BigQuery Release (${date})\n📍 [${type}]\n\n`;
    const footer = `\n\nRead more: ${link}`;
    
    // Twitter Web Intent counts any URL as 23 characters
    const xUrlLength = 23;
    const reservedLength = header.length + footer.replace(link, '').length + xUrlLength;
    const maxTextLength = 280 - reservedLength;
    
    let parsedText = text;
    if (parsedText.length > maxTextLength) {
        parsedText = parsedText.substring(0, maxTextLength - 3) + "...";
    }
    
    return `${header}${parsedText}${footer}`;
}

// Initialize Tweet Modal
function initTweetModal(date, type, text, link) {
    activeTweetLink = link;
    
    // Setup Modal Metadata
    previewDate.textContent = date;
    previewTag.textContent = type;
    previewTag.className = `preview-tag card-tag-${type.toLowerCase()}`;
    
    // Generate draft
    const draft = generateTweetDraft(date, type, text, link);
    tweetTextarea.value = draft;
    
    // Reset Copy Button
    copyBtnText.textContent = "Copy Text";
    
    // Open Modal
    tweetModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Lock background scroll
    
    // Update Character Ring & Count
    handleTweetInput();
}

// Close Modal
function closeTweetModal() {
    tweetModal.classList.add('hidden');
    document.body.style.overflow = ''; // Restore scroll
    // Remove all highlights on close
    document.querySelectorAll('.update-card').forEach(c => c.classList.remove('selected'));
}

// Handle Tweet Input & Character Limit Counter Ring
function handleTweetInput() {
    const text = tweetTextarea.value;
    
    // Character Limit logic
    // We compute exact count. (Note: X Intent shortens URLs to 23. Let's do exact count for local text editing,
    // which maps 1-1 with how it looks in our text area, but we can also adjust it for real X length).
    // Let's implement X-adjusted length. X counts any URL in text as 23 characters.
    // Let's write a simple URL detector to calculate X-adjusted character count.
    const urlPattern = /https?:\/\/[^\s]+/g;
    let xAdjustedLength = text.length;
    const urls = text.match(urlPattern);
    
    if (urls) {
        urls.forEach(url => {
            xAdjustedLength = xAdjustedLength - url.length + 23;
        });
    }
    
    const limit = 280;
    const remaining = limit - xAdjustedLength;
    
    // Update counter text
    charCount.textContent = remaining;
    
    // Compute Ring Stroke Fill Percentage
    const percentage = Math.min(100, (xAdjustedLength / limit) * 100);
    charRingFill.setAttribute('stroke-dasharray', `${percentage}, 100`);
    
    // Ring styling states
    const wrapper = document.querySelector('.char-count-ring');
    wrapper.className = 'char-count-ring';
    
    if (remaining < 0) {
        wrapper.classList.add('char-count-error');
        btnPublishTweet.disabled = true;
        btnPublishTweet.style.opacity = '0.5';
        btnPublishTweet.style.pointerEvents = 'none';
    } else {
        btnPublishTweet.disabled = false;
        btnPublishTweet.style.opacity = '1';
        btnPublishTweet.style.pointerEvents = 'auto';
        if (remaining <= 20) {
            wrapper.classList.add('char-count-warning');
        }
    }
}

// Copy Tweet Content to Clipboard
async function copyTweetText() {
    try {
        await navigator.clipboard.writeText(tweetTextarea.value);
        copyBtnText.textContent = "Copied!";
        showToast("Copied text to clipboard!");
    } catch (err) {
        console.error('Failed to copy text', err);
        showToast("Failed to copy text.");
    }
}

// Show Alert Toast
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2500);
}

// Publish Tweet via X Web Intent
function publishTweet() {
    const text = tweetTextarea.value;
    const xIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(xIntentUrl, '_blank', 'noopener,noreferrer');
    closeTweetModal();
}
