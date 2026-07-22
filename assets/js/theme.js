// Synchronize dark class and data-theme attribute on load without transition lag
(function() {
  document.documentElement.classList.add('disable-transitions');
  const savedTheme = localStorage.getItem('theme');
  const isLight = savedTheme === 'light';
  if (isLight) {
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  window.requestAnimationFrame(() => {
    setTimeout(() => {
      document.documentElement.classList.remove('disable-transitions');
    }, 50);
  });
})();
