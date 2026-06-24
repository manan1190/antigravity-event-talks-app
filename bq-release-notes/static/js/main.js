// Global Application State
let allEntries = [];
let selectedEntryId = null;
let currentFilter = 'all';

// DOM Elements
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('search-input');
const filterTags = document.getElementById('filter-tags');
const resultsCount = document.getElementById('results-count');
const refreshBtn = document.getElementById('refresh-btn');
const refreshIcon = document.getElementById('refresh-icon');

const composerEmptyState = document.getElementById('composer-empty-state');
const composerActiveState = document.getElementById('composer-active-state');
const composerNoteBadge = document.getElementById('composer-note-badge');
const composerNoteDate = document.getElementById('composer-note-date');
const tweetTextarea = document.getElementById('tweet-textarea');
const charCountElem = document.getElementById('char-count');
const copyTweetBtn = document.getElementById('copy-tweet-btn');
const tweetBtn = document.getElementById('tweet-btn');
const toastContainer = document.getElementById('toast-container');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchReleaseNotes();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Refresh action
    refreshBtn.addEventListener('click', fetchReleaseNotes);
    
    // Search action
    searchInput.addEventListener('input', filterAndRender);
    
    // Filter tags action
    filterTags.addEventListener('click', (e) => {
        const tag = e.target.closest('.filter-tag');
        if (!tag) return;
        
        // Update active class
        document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
        
        currentFilter = tag.dataset.type;
        filterAndRender();
    });
    
    // Tweet composer input event for character counting
    tweetTextarea.addEventListener('input', updateCharCount);
    
    // Tweet action
    tweetBtn.addEventListener('click', handleTweetAction);
    
    // Copy action
    copyTweetBtn.addEventListener('click', handleCopyAction);
}

// Fetch Release Notes from Flask API
async function fetchReleaseNotes() {
    try {
        setLoadingState(true);
        const response = await fetch('/api/release-notes');
        
        if (!response.ok) {
            throw new Error('Failed to fetch release notes from API.');
        }
        
        const data = await response.json();
        allEntries = data.entries || [];
        
        filterAndRender();
        resetComposer();
        showToast('Successfully fetched latest release notes', 'success');
    } catch (error) {
        console.error(error);
        renderErrorState(error.message);
        showToast('Failed to retrieve release notes', 'error');
    } finally {
        setLoadingState(false);
    }
}

// Toggle Loading Spinner
function setLoadingState(isLoading) {
    if (isLoading) {
        refreshBtn.disabled = true;
        refreshIcon.classList.add('refreshing-icon');
    } else {
        refreshBtn.disabled = false;
        refreshIcon.classList.remove('refreshing-icon');
    }
}

// Render Error State
function renderErrorState(message) {
    notesContainer.innerHTML = `
        <div class="error-state">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <h3>Error Loading Feed</h3>
            <p>${message}</p>
            <button class="btn btn-secondary" onclick="fetchReleaseNotes()" style="margin-top: 1rem;">
                <i class="fa-solid fa-arrows-rotate"></i> Try Again
            </button>
        </div>
    `;
    resultsCount.textContent = '0';
}

// Filter and Render Release Notes
function filterAndRender() {
    const searchQuery = searchInput.value.toLowerCase().strip ? searchInput.value.toLowerCase().trim() : searchInput.value.toLowerCase();
    
    const filtered = allEntries.filter(entry => {
        // Apply category filter
        const matchFilter = currentFilter === 'all' || entry.type.toLowerCase() === currentFilter;
        
        // Apply search query
        const matchSearch = !searchQuery || 
            entry.type.toLowerCase().includes(searchQuery) ||
            entry.date.toLowerCase().includes(searchQuery) ||
            entry.content.toLowerCase().includes(searchQuery);
            
        return matchFilter && matchSearch;
    });
    
    renderEntries(filtered);
    resultsCount.textContent = filtered.length;
}

// Render Entries to DOM
function renderEntries(entries) {
    if (entries.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-feed-state">
                <i class="fa-solid fa-folder-open"></i>
                <h3>No Release Notes Found</h3>
                <p>Try resetting filters or searching for another keyword.</p>
            </div>
        `;
        return;
    }
    
    notesContainer.innerHTML = '';
    
    entries.forEach(entry => {
        const typeClass = `type-${entry.type.toLowerCase()}`;
        const badgeClass = getBadgeClass(entry.type);
        const isSelected = selectedEntryId === entry.id;
        
        const card = document.createElement('div');
        card.className = `note-card ${typeClass} ${isSelected ? 'selected' : ''}`;
        card.dataset.id = entry.id;
        
        card.innerHTML = `
            <div class="note-header">
                <div class="note-meta">
                    <span class="badge ${badgeClass}">${entry.type}</span>
                    <span class="note-date"><i class="fa-regular fa-calendar" style="margin-right: 0.25rem;"></i> ${entry.date}</span>
                </div>
                <div class="note-actions">
                    <button class="card-action-btn tweet-btn-direct" title="Quick Tweet" onclick="quickTweet(event, '${entry.id}')">
                        <i class="fa-brands fa-x-twitter"></i>
                    </button>
                    <button class="card-action-btn select-btn" title="Select to edit Tweet">
                        <i class="fa-solid fa-feather-pointed"></i>
                    </button>
                </div>
            </div>
            <div class="note-body">
                ${entry.content}
            </div>
        `;
        
        // Click behavior to select card
        card.addEventListener('click', (e) => {
            // Prevent trigger on direct tweet icon click
            if (e.target.closest('.tweet-btn-direct')) return;
            selectEntry(entry.id);
        });
        
        notesContainer.appendChild(card);
    });
}

// Map entry type to badge CSS class
function getBadgeClass(type) {
    const t = type.toLowerCase();
    if (t === 'feature') return 'feat';
    if (t === 'breaking') return 'break';
    if (t === 'announcement') return 'announce';
    if (t === 'issue') return 'issue';
    if (t === 'change') return 'change';
    return 'other';
}

// Select specific release note card
function selectEntry(id) {
    selectedEntryId = id;
    
    // Highlight active card
    document.querySelectorAll('.note-card').forEach(card => {
        if (card.dataset.id === id) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });
    
    // Find entry object
    const entry = allEntries.find(e => e.id === id);
    if (!entry) return;
    
    // Populate Composer
    composerNoteBadge.className = `badge ${getBadgeClass(entry.type)}`;
    composerNoteBadge.textContent = entry.type;
    composerNoteDate.textContent = entry.date;
    
    // Generate initial tweet draft
    const intro = `📢 BigQuery ${entry.type} (${entry.date}):\n`;
    const link = entry.link || 'https://cloud.google.com/bigquery/docs/release-notes';
    
    // Twitter handles URLs as exactly 23 characters.
    // Calculate space remaining for body text
    const introLen = intro.length;
    const urlLen = 23;
    const suffix = `\n\nRead more: ${link}`;
    const suffixLen = 12 + urlLen; // "\n\nRead more: " + 23
    
    const maxBodyLen = 280 - introLen - suffixLen;
    let bodyText = entry.clean_text;
    
    if (bodyText.length > maxBodyLen) {
        bodyText = bodyText.substring(0, maxBodyLen - 3) + '...';
    }
    
    tweetTextarea.value = `${intro}${bodyText}${suffix}`;
    updateCharCount();
    
    // Show active composer view
    composerEmptyState.classList.add('hidden');
    composerActiveState.classList.remove('hidden');
}

// Reset Composer View
function resetComposer() {
    selectedEntryId = null;
    composerActiveState.classList.add('hidden');
    composerEmptyState.classList.remove('hidden');
}

// Count characters taking into account Twitter URL shortening behavior
function getTwitterCharCount(text) {
    // Regex for matching HTTP/HTTPS URLs
    const urlRegex = /https?:\/\/[^\s]+/g;
    let count = text.length;
    
    const matches = text.match(urlRegex);
    if (matches) {
        for (const match of matches) {
            // Subtract actual URL size, add 23 characters
            count = count - match.length + 23;
        }
    }
    return count;
}

// Update Character Counter display
function updateCharCount() {
    const text = tweetTextarea.value;
    const count = getTwitterCharCount(text);
    
    charCountElem.textContent = `${count} / 280`;
    
    if (count > 280) {
        charCountElem.classList.add('warning');
        tweetBtn.disabled = true;
    } else {
        charCountElem.classList.remove('warning');
        tweetBtn.disabled = false;
    }
}

// Direct tweet from card (Quick share)
function quickTweet(event, id) {
    event.stopPropagation();
    selectEntry(id);
    handleTweetAction();
}

// Trigger post action (Opens X Web Intent)
function handleTweetAction() {
    const text = tweetTextarea.value;
    const count = getTwitterCharCount(text);
    
    if (count > 280) {
        showToast('Tweet exceeds character limit of 280', 'error');
        return;
    }
    
    const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(twitterIntentUrl, '_blank', 'noopener,noreferrer');
    showToast('Redirected to Twitter to publish!', 'success');
}

// Copy Tweet text to clipboard
function handleCopyAction() {
    const text = tweetTextarea.value;
    navigator.clipboard.writeText(text)
        .then(() => {
            showToast('Tweet content copied to clipboard!', 'success');
        })
        .catch(err => {
            console.error('Could not copy text: ', err);
            showToast('Failed to copy text to clipboard', 'error');
        });
}

// Show Toast notification popup
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${iconClass}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger CSS fade in
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Remove toast after duration
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
