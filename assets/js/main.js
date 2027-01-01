  // "/about.html" or "/about" -> "about"; "/" -> "index"
  const pageName = path => path.split('/').pop().replace('.html', '') || 'index';
  const current = pageName(window.location.pathname);

  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    if (pageName(link.getAttribute('href')) === current) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

// right click disabled 
document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
});