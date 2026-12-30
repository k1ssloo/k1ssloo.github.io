(() => {
  const root = document.documentElement;

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  // 1. Light / Dark Theme Toggle
  const themeBtn = document.getElementById('theme-toggle');
  function syncThemeButton() {
    if (!themeBtn) return;
    const isDark = root.dataset.theme === 'dark';
    const icon = themeBtn.querySelector('i');
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    if (icon) {
      icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    }
  }

  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = nextTheme;
      try {
        localStorage.setItem('theme', nextTheme);
      } catch (_) {}
      syncThemeButton();
    });
  }

  // 2. Copy Email Chip
  const emailBtn = document.getElementById('copy-email-btn');
  if (emailBtn) {
    const labelEl = emailBtn.querySelector('.email-text');
    const iconEl = emailBtn.querySelector('.email-copy-icon');
    const originalText = labelEl ? labelEl.textContent : '';
    let resetTimer = null;

    emailBtn.addEventListener('click', () => {
      const email = emailBtn.dataset.email || 'LiuYishanO.o@gmail.com';
      copyText(email).then(() => {
        emailBtn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copied email!';
        if (iconEl) iconEl.className = 'fas fa-check email-copy-icon';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          emailBtn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = originalText;
          if (iconEl) iconEl.className = 'far fa-copy email-copy-icon';
        }, 1800);
      }).catch(() => {});
    });
  }

  // 3. BibTeX Toggle & Copy
  document.querySelectorAll('.bibtex-toggle-btn').forEach((btn) => {
    const targetId = btn.getAttribute('aria-controls');
    const drawer = targetId ? document.getElementById(targetId) : null;
    if (!drawer) return;

    btn.addEventListener('click', () => {
      const willOpen = drawer.hasAttribute('hidden');
      if (willOpen) {
        drawer.removeAttribute('hidden');
      } else {
        drawer.setAttribute('hidden', '');
      }
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.querySelectorAll('.bibtex-copy-btn').forEach((btn) => {
    const targetId = btn.dataset.copyTarget;
    const codeEl = targetId ? document.getElementById(targetId) : null;
    if (!codeEl) return;
    let resetTimer = null;

    btn.addEventListener('click', () => {
      copyText(codeEl.textContent.trim()).then(() => {
        btn.classList.add('is-copied');
        btn.innerHTML = '<i class="fas fa-check"></i> Copied';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.innerHTML = '<i class="far fa-copy"></i> Copy';
        }, 1800);
      }).catch(() => {});
    });
  });

  // 4. Figure Lightbox (<dialog>)
  const lightbox = document.getElementById('figure-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg) {
    document.querySelectorAll('.teaser-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.fullSrc || btn.querySelector('img')?.src;
        const caption = btn.dataset.caption || btn.querySelector('img')?.alt || '';
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = caption;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // 5. Active Section Scroll Highlighting
  const navLinks = Array.from(document.querySelectorAll('.section-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.replace(/^#/, '');
      const el = id ? document.getElementById(id) : null;
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  function setActive(id) {
    sections.forEach((item) => {
      item.link.classList.toggle('is-active', item.id === id);
    });
  }

  if (sections.length > 0) {
    setActive(sections[0].id);

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href')?.replace(/^#/, '');
        if (id) setActive(id);
      });
    });

    if ('IntersectionObserver' in window) {
      const visible = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visible.add(entry.target.id);
            } else {
              visible.delete(entry.target.id);
            }
          });
          const activeItem = sections.find((item) => visible.has(item.id));
          if (activeItem) {
            setActive(activeItem.id);
          }
        },
        { rootMargin: '-12% 0px -65% 0px', threshold: 0 }
      );

      sections.forEach((item) => observer.observe(item.el));
    }

    window.addEventListener(
      'scroll',
      () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12) {
          setActive(sections[sections.length - 1].id);
        }
      },
      { passive: true }
    );
  }
})();
