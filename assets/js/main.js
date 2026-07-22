document.addEventListener('DOMContentLoaded', () => {
  // Sidebar Drawer Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const sidebarDrawer = document.getElementById('sidebarDrawer');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const sidebarClose = document.getElementById('sidebarClose');

  function openSidebar() {
    if (sidebarDrawer) sidebarDrawer.classList.add('active');
    if (sidebarOverlay) sidebarOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    if (sidebarDrawer) sidebarDrawer.classList.remove('active');
    if (sidebarOverlay) sidebarOverlay.classList.remove('active');
    document.body.style.overflow = '';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = sidebarDrawer && sidebarDrawer.classList.contains('active');
      isOpen ? closeSidebar() : openSidebar();
    });
  }

  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  // Close sidebar on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebarDrawer && sidebarDrawer.classList.contains('active')) {
      closeSidebar();
    }
  });

  // Category Dropdown Toggle with Hover Grace Period
  const dropdowns = document.querySelectorAll('.nav-dropdown');
  dropdowns.forEach(dropdown => {
    const trigger = dropdown.querySelector('.nav-dropdown-trigger');
    let closeTimer = null;

    dropdown.addEventListener('mouseenter', () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdown.classList.add('hover-open');
    });

    dropdown.addEventListener('mouseleave', () => {
      closeTimer = setTimeout(() => {
        dropdown.classList.remove('hover-open');
      }, 400); // 400ms grace period so menu never disappears while moving cursor
    });

    if (trigger) {
      trigger.addEventListener('click', (e) => {
        // On mobile, toggle dropdown instead of navigating
        if (window.innerWidth <= 768) {
          e.preventDefault();
          dropdown.classList.toggle('open');
        }
      });
    }
  });

  // Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  const moonIcon = '<svg fill="none" width="20" height="20" style="width: 20px; height: 20px;" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>';
  const sunIcon = '<svg fill="none" width="20" height="20" style="width: 20px; height: 20px;" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>';

  function updateThemeUI() {
    if (themeToggle) {
      const isDark = document.documentElement.classList.contains('dark') || document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        themeToggle.innerHTML = sunIcon;
        themeToggle.setAttribute('aria-label', 'Toggle Light Mode');
      } else {
        themeToggle.innerHTML = moonIcon;
        themeToggle.setAttribute('aria-label', 'Toggle Dark Mode');
      }
    }
  }

  updateThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.documentElement.classList.add('disable-transitions');
      const isDark = document.documentElement.classList.contains('dark') || document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
      updateThemeUI();
      window.requestAnimationFrame(() => {
        setTimeout(() => {
          document.documentElement.classList.remove('disable-transitions');
        }, 50);
      });
    });
  }

  // Browser-Native Back Button Handler
  const backBtn = document.getElementById('nav-back-btn');
  if (backBtn) {
    const rawPath = window.location.pathname;
    const currentPath = (rawPath.length > 1 && rawPath.endsWith('/')) ? rawPath.slice(0, -1) : rawPath;

    // Top-level hub pages (Home, Tools root, Blog root, About, Contact) never show a Back button
    const isTopHub = (
      currentPath === '/' || currentPath === '/index.html' || currentPath === '' ||
      currentPath === '/tools.html' || currentPath === '/tools' ||
      currentPath === '/blog' || currentPath === '/blog/' || currentPath === '/blog/index.html' ||
      currentPath === '/about' || currentPath === '/about.html' ||
      currentPath === '/contact' || currentPath === '/contact.html' ||
      currentPath === '/privacy-policy' || currentPath === '/terms' || currentPath === '/disclaimer'
    );

    if (isTopHub) {
      backBtn.style.display = 'none';
    } else {
      backBtn.style.display = 'inline-flex';
      const textSpan = backBtn.querySelector('.back-text');
      if (textSpan) {
        textSpan.textContent = 'Back';
      }

      backBtn.addEventListener('click', (e) => {
        e.preventDefault();
        let hasInternalReferrer = false;
        try {
          if (document.referrer) {
            const refUrl = new URL(document.referrer);
            if (refUrl.origin === window.location.origin) {
              hasInternalReferrer = true;
            }
          }
        } catch (_err) {}

        if (hasInternalReferrer && window.history.length > 1) {
          window.history.back();
        } else {
          if (currentPath.startsWith('/blog/')) {
            window.location.href = '/blog/index.html';
          } else {
            window.location.href = '/';
          }
        }
      });
    }
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
  }
});
