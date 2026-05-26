document.addEventListener('DOMContentLoaded', function() {
    var searchInput = document.getElementById('global-search');
    var toolsGrid = document.getElementById('featured-tools');
    var noResults = document.getElementById('search-no-results');
    var catBtns = document.querySelectorAll('.filter-btn');
    var dropdown = document.getElementById('search-dropdown');

    if (!searchInput || !toolsGrid) return;

    var cards = toolsGrid.querySelectorAll('.tool-card');
    var currentFilter = 'all';
    var currentQuery = '';
    var debounceTimer;
    var highlightIndex = -1;
    var dropdownOpen = false;

    function cleanText(text) {
        return text.toLowerCase().trim();
    }

    function updateGrid() {
        var visibleCount = 0;
        var queryWords = cleanText(currentQuery).split(/\s+/).filter(function(w) { return w; });
        var isSearching = queryWords.length > 0;

        cards.forEach(function(card, index) {
            var title = cleanText(card.querySelector('h3').textContent.toLowerCase());
            var desc = cleanText(card.querySelector('p').textContent.toLowerCase());
            var cat = card.getAttribute('data-category');
            var matchesSearch = isSearching ? queryWords.every(function(word) {
                return title.indexOf(word) !== -1 || desc.indexOf(word) !== -1;
            }) : true;
            var matchesCat = currentFilter === 'all' || cat === currentFilter;
            var shouldShow = matchesSearch && matchesCat;

            if (shouldShow) {
                if (!isSearching && currentFilter === 'all') {
                    card.style.display = index < 16 ? 'flex' : 'none';
                } else {
                    card.style.display = 'flex';
                }
                if (card.style.display === 'flex') visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (noResults) {
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    // --- Search Dropdown ---
    var catColors = {
        image: { bg: 'rgba(59,130,246,0.15)', color: '#3b82f6' },
        pdf: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' },
        text: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
        seo: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
        qr: { bg: 'rgba(139,92,246,0.15)', color: '#8b5cf6' },
        dev: { bg: 'rgba(236,72,153,0.15)', color: '#ec4899' },
        calc: { bg: 'rgba(14,165,233,0.15)', color: '#0ea5e9' }
    };
    var catInitials = {
        image: 'Im', pdf: 'Pd', text: 'Tx', seo: 'SE',
        qr: 'QR', dev: 'Dv', calc: 'Ca'
    };

    function getMatches() {
        var qw = cleanText(searchInput.value).split(/\s+/).filter(function(w) { return w; });
        if (qw.length === 0) return [];
        var matched = [];
        cards.forEach(function(c) {
            var title = cleanText(c.querySelector('h3').textContent.toLowerCase());
            var desc = cleanText(c.querySelector('p').textContent.toLowerCase());
            if (qw.every(function(w) { return title.indexOf(w) !== -1 || desc.indexOf(w) !== -1; })) {
                matched.push(c);
            }
        });
        return matched;
    }

    function buildDropdown(matches) {
        dropdown.innerHTML = '';
        if (matches.length === 0) {
            dropdown.classList.remove('active');
            dropdownOpen = false;
            return;
        }
        var html = '';
        for (var i = 0; i < Math.min(matches.length, 8); i++) {
            var c = matches[i];
            var cat = c.getAttribute('data-category');
            var colors = catColors[cat] || catColors.dev;
            var initial = catInitials[cat] || '?';
            html += '<a href="' + c.getAttribute('href') + '" class="search-dropdown-item" data-idx="' + i + '">' +
                '<span class="dd-icon" style="background:' + colors.bg + ';color:' + colors.color + '">' + initial + '</span>' +
                '<span class="dd-info"><span class="dd-title">' + c.querySelector('h3').textContent + '</span>' +
                '<span class="dd-cat">' + cat + '</span></span></a>';
        }
        dropdown.innerHTML = html;
        dropdown.classList.add('active');
        dropdownOpen = true;
        highlightIndex = -1;
    }

    function hideDropdown() {
        dropdown.classList.remove('active');
        dropdownOpen = false;
        highlightIndex = -1;
    }

    function highlightItem(idx) {
        var items = dropdown.querySelectorAll('.search-dropdown-item');
        for (var i = 0; i < items.length; i++) items[i].classList.remove('highlight');
        if (items[idx]) items[idx].classList.add('highlight');
        highlightIndex = idx;
    }

    if (dropdown) {
        // mousedown fires before blur, so we navigate without the dropdown disappearing first
        dropdown.addEventListener('mousedown', function(e) {
            var item = e.target.closest('.search-dropdown-item');
            if (item) {
                e.preventDefault();
                var href = item.getAttribute('href');
                hideDropdown();
                window.location.href = href;
            }
        });

        // touchstart for mobile — fires before blur
        dropdown.addEventListener('touchstart', function(e) {
            var item = e.target.closest('.search-dropdown-item');
            if (item) {
                var href = item.getAttribute('href');
                hideDropdown();
                // Brief timeout so the user sees the highlight, then navigate
                setTimeout(function() {
                    window.location.href = href;
                }, 50);
            }
        });
    }

    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        currentQuery = searchInput.value.toLowerCase().trim();
        if (currentQuery.length > 0) {
            currentFilter = 'all';
            catBtns.forEach(function(b) {
                b.style.background = 'var(--card-bg)';
                b.style.color = 'var(--text-muted)';
                b.style.borderColor = 'var(--border)';
            });
            var allBtn = Array.from(catBtns).find(function(b) { return b.getAttribute('data-filter') === 'all'; });
            if (allBtn) {
                allBtn.style.background = 'var(--primary)';
                allBtn.style.color = 'white';
                allBtn.style.borderColor = 'var(--primary)';
            }
        }
        buildDropdown(getMatches());
        debounceTimer = setTimeout(updateGrid, 250);
    });

    searchInput.addEventListener('keydown', function(e) {
        if (!dropdownOpen) return;
        var items = dropdown.querySelectorAll('.search-dropdown-item');
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            highlightItem(Math.min(highlightIndex + 1, items.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            highlightItem(Math.max(highlightIndex - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightIndex >= 0 && items[highlightIndex]) {
                hideDropdown();
                window.location.href = items[highlightIndex].getAttribute('href');
            }
        } else if (e.key === 'Escape') {
            hideDropdown();
            searchInput.blur();
        }
    });

    // On blur, wait 300ms before hiding — gives time for a tap on a dropdown item to register
    searchInput.addEventListener('blur', function() {
        setTimeout(function() {
            var ae = document.activeElement;
            if (ae && ae.closest && ae.closest('.search-dropdown-item')) return;
            hideDropdown();
        }, 300);
    });

    searchInput.addEventListener('focus', function() {
        buildDropdown(getMatches());
    });
    // --- End Search Dropdown ---

    catBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            catBtns.forEach(function(b) {
                b.style.background = 'var(--card-bg)';
                b.style.color = 'var(--text-muted)';
                b.style.borderColor = 'var(--border)';
            });
            btn.style.background = 'var(--primary)';
            btn.style.color = 'white';
            btn.style.borderColor = 'var(--primary)';
            currentFilter = btn.getAttribute('data-filter');
            updateGrid();
        });
    });
});
