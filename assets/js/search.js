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

        function editDistance(a, b, maxDist) {
            if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
            const m = a.length, n = b.length;
            let prev = Array.from({length: n + 1}, (_, i) => i);
            let curr = new Array(n + 1);
            for (let i = 1; i <= m; i++) {
                curr[0] = i;
                let rowMin = i;
                for (let j = 1; j <= n; j++) {
                    const cost = a[i-1] === b[j-1] ? 0 : 1;
                    curr[j] = Math.min(prev[j] + 1, curr[j-1] + 1, prev[j-1] + cost);
                }
                rowMin = Math.min(...curr);
                if (rowMin > maxDist) return maxDist + 1;
                [prev, curr] = [curr, prev];
            }
            return prev[n];
        }

        function fuzzyWordMatch(query, text) {
            if (text.includes(query)) return true;
            if (query.length < 3) return false;
            const maxDist = query.length <= 4 ? 1 : 2;
            const textWords = text.split(/[\s\-]+/);
            for (let i = 0; i < textWords.length; i++) {
                const tw = textWords[i];
                if (tw.includes(query) || query.includes(tw)) return true;
                if (editDistance(query, tw, maxDist) <= maxDist) return true;
                if (tw.length > query.length) {
                    for (let s = 0; s <= tw.length - query.length; s++) {
                        if (editDistance(query, tw.slice(s, s + query.length + 1), maxDist) <= maxDist) return true;
                    }
                }
            }
            return false;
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
                const combined = title + ' ' + desc + ' ' + cat;
                return queryWords.every(word => fuzzyWordMatch(word, combined));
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
                const title = cleanText(card.querySelector('h3').textContent);
                const desc = cleanText(card.querySelector('p').textContent);
                const cat = card.getAttribute('data-category') || '';
                const combined = title + ' ' + desc + ' ' + cat;

                const matchesSearch = isSearching ? queryWords.every(word => fuzzyWordMatch(word, combined)) : true;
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


// Typing Animation for Hero Subtitle
document.addEventListener('DOMContentLoaded', () => {
    const subtitleEl = document.querySelector('.hero-subtitle');
    if (subtitleEl) {
        const phrases = [
            "Private, fast, browser-based utilities — no account needed.",
            "100+ free tools to boost your productivity instantly.",
            "Image manipulation, PDF editing, and dev tools in one place.",
            "Secure and local processing — your files never leave your device."
        ];
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = true;
        
        // Add cursor blink animation to style
        const style = document.createElement('style');
        style.textContent = '@keyframes blink { 0%, 100% { border-color: transparent; } 50% { border-color: currentColor; } } .hero-subtitle { min-height: 1.5em; }';
        document.head.appendChild(style);

        // initial state
        subtitleEl.innerHTML = '<span id="tw-text"></span>';
        const twText = subtitleEl.querySelector('#tw-text');
        twText.textContent = phrases[0];

        function typeWriter() {
            const currentPhrase = phrases[phraseIndex];
            
            if (isDeleting) {
                charIndex--;
            } else {
                charIndex++;
            }
            
            twText.textContent = currentPhrase.substring(0, charIndex);
            
            let typeSpeed = isDeleting ? 30 : 60;
            
            if (!isDeleting && charIndex === currentPhrase.length) {
                typeSpeed = 2500; // Pause at end of phrase
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                typeSpeed = 500; // Pause before typing next
            }
            
            setTimeout(typeWriter, typeSpeed);
        }
        
        // Start deleting effect after a delay
        setTimeout(typeWriter, 3000);
    }
});
