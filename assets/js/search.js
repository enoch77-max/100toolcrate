document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('global-search');
    const toolsGrid = document.getElementById('featured-tools');
    const noResults = document.getElementById('search-no-results');
    const catBtns = document.querySelectorAll('.filter-btn');
    const searchPreview = document.getElementById('search-preview');
    const viewAllToolsBtn = document.querySelector('.explore-btn[href="#featured-tools"]');
    const mobileSearchQuery = window.matchMedia('(max-width: 1024px)');

    if (searchInput && toolsGrid) {
        const cards = toolsGrid.querySelectorAll('.tool-card');

        let currentFilter = 'all';
        let currentQuery = '';
        let showAllTools = false;
        let debounceTimer;

        function cleanText(text) {
            return text.toLowerCase().trim();
        }

        function isPreviewMode() {
            return Boolean(searchPreview && mobileSearchQuery.matches);
        }

        function getMatches(query) {
            const queryWords = cleanText(query).split(/\s+/).filter(w=>w);
            if (!queryWords.length) return [];

            return Array.from(cards).filter(card => {
                const title = cleanText(card.querySelector('h3').textContent);
                const desc = cleanText(card.querySelector('p').textContent);
                const cat = card.getAttribute('data-category') || '';
                return queryWords.every(word => title.includes(word) || desc.includes(word) || cat.includes(word));
            });
        }

        function hidePreview() {
            if (!searchPreview) return;
            searchPreview.classList.remove('active');
            searchPreview.replaceChildren();
            searchInput.setAttribute('aria-expanded', 'false');
        }

        function renderPreview(query) {
            if (!searchPreview) return;
            const matches = getMatches(query).slice(0, 7);
            searchPreview.replaceChildren();

            if (!query.trim()) {
                hidePreview();
                return;
            }

            if (!matches.length) {
                const empty = document.createElement('div');
                empty.className = 'search-preview-empty';
                empty.textContent = 'No tools found';
                searchPreview.appendChild(empty);
            } else {
                matches.forEach(card => {
                    const item = document.createElement('a');
                    item.className = 'search-preview-item';
                    item.href = card.getAttribute('href');
                    item.setAttribute('role', 'option');

                    const icon = card.querySelector('.icon-box').cloneNode(true);
                    const body = document.createElement('span');
                    body.className = 'search-preview-copy';

                    const title = document.createElement('strong');
                    title.textContent = card.querySelector('h3').textContent;

                    const meta = document.createElement('span');
                    const cat = card.getAttribute('data-category') || 'tool';
                    meta.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);

                    body.append(title, meta);
                    item.append(icon, body);
                    searchPreview.appendChild(item);
                });
            }

            searchPreview.classList.add('active');
            searchInput.setAttribute('aria-expanded', 'true');
        }

        function updateGrid() {
            let visibleCount = 0;
            const queryWords = cleanText(currentQuery).split(/\s+/).filter(w=>w);
            const isSearching = queryWords.length > 0;

            cards.forEach((card, index) => {
                const title = cleanText(card.querySelector('h3').textContent.toLowerCase());
                const desc = cleanText(card.querySelector('p').textContent.toLowerCase());
                const cat = card.getAttribute('data-category');

                const matchesSearch = isSearching ? queryWords.every(word => title.includes(word) || desc.includes(word)) : true;
                const matchesCat = currentFilter === 'all' || cat === currentFilter;

                const shouldShow = matchesSearch && matchesCat;

                if (shouldShow) {
                    if (!isSearching && currentFilter === 'all') {
                         // Default state: show only first 16 to save space until View All Tools is clicked.
                         card.style.display = showAllTools || index < 16 ? 'flex' : 'none';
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

        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            currentQuery = e.target.value.toLowerCase().trim();
            if (isPreviewMode()) {
                renderPreview(currentQuery);
                return;
            }
            if (currentQuery.length > 0) {
                currentFilter = 'all';
                catBtns.forEach(b => {
                    b.style.background = 'var(--card-bg)';
                    b.style.color = 'var(--text-muted)';
                    b.style.borderColor = 'var(--border)';
                });
                const allBtn = Array.from(catBtns).find(b => b.getAttribute('data-filter') === 'all');
                if (allBtn) {
                     allBtn.style.background = 'var(--primary)';
                     allBtn.style.color = 'white';
                     allBtn.style.borderColor = 'var(--primary)';
                }
            }
            debounceTimer = setTimeout(updateGrid, 250);
        });

        if (viewAllToolsBtn) {
            viewAllToolsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                hidePreview();
                showAllTools = true;
                currentFilter = 'all';
                currentQuery = '';
                searchInput.value = '';
                catBtns.forEach(b => {
                    const isAll = b.getAttribute('data-filter') === 'all';
                    b.style.background = isAll ? 'var(--primary)' : 'var(--card-bg)';
                    b.style.color = isAll ? 'white' : 'var(--text-muted)';
                    b.style.borderColor = isAll ? 'var(--primary)' : 'var(--border)';
                });
                updateGrid();
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }

        searchInput.addEventListener('focus', () => {
            if (isPreviewMode() && searchInput.value.trim()) {
                renderPreview(searchInput.value);
            }
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') hidePreview();
        });

        document.addEventListener('click', (e) => {
            if (!searchPreview || !searchPreview.classList.contains('active')) return;
            if (e.target === searchInput || searchPreview.contains(e.target)) return;
            hidePreview();
        });

        mobileSearchQuery.addEventListener('change', () => {
            hidePreview();
            if (!mobileSearchQuery.matches) {
                currentQuery = searchInput.value.toLowerCase().trim();
                updateGrid();
            } else {
                currentQuery = '';
                updateGrid();
            }
        });

        catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                hidePreview();
                catBtns.forEach(b => {
                    b.style.background = 'var(--card-bg)';
                    b.style.color = 'var(--text-muted)';
                    b.style.borderColor = 'var(--border)';
                });
                btn.style.background = 'var(--primary)';
                btn.style.color = 'white';
                btn.style.borderColor = 'var(--primary)';

                currentFilter = btn.getAttribute('data-filter');
                showAllTools = currentFilter === 'all';
                updateGrid();
            });
        });
    }
});
