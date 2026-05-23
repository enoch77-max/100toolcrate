document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('global-search');
    const toolsGrid = document.getElementById('featured-tools');
    const noResults = document.getElementById('search-no-results');
    const catBtns = document.querySelectorAll('.filter-btn');
    
    if (searchInput && toolsGrid) {
        const cards = toolsGrid.querySelectorAll('.tool-card');
        
        let currentFilter = 'all';
        let currentQuery = '';
        let debounceTimer;

        function cleanText(text) {
            return text.toLowerCase().trim();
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
                         // Default state: show only first 16 to save space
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

        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            currentQuery = e.target.value.toLowerCase().trim();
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

        catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                catBtns.forEach(b => {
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
    }
});
