// Apply theme before DOM loads to prevent flashing
(function() {
  document.documentElement.setAttribute('data-theme', 'dark');
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.documentElement.removeAttribute('data-theme');
  }
})();
