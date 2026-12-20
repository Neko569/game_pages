(() => {
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav drawer
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Homepage category filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const gameCards = document.querySelectorAll('.game-card');
  if (filterBtns.length && gameCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        gameCards.forEach((card) => {
          const cat = card.dataset.category || '';
          const show = filter === 'all' || cat === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // Toast helper
  let toastEl = document.querySelector('.toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  };

  // Copy TapTap link buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast('已复制 TapTap 链接');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('已复制 TapTap 链接');
      }
    });
  });

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Screenshot Lightbox
  const shots = Array.from(document.querySelectorAll('.shot-card'));
  if (shots.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '游戏截图预览');
    lb.innerHTML = `
      <button type="button" class="lightbox-btn lightbox-close" aria-label="关闭预览">×</button>
      <button type="button" class="lightbox-btn lightbox-prev" aria-label="上一张">‹</button>
      <div class="lightbox-stage">
        <img class="lightbox-img" src="" alt="" />
        <div class="lightbox-caption">
          <span class="lightbox-text"></span>
          <span class="lightbox-counter"></span>
        </div>
      </div>
      <button type="button" class="lightbox-btn lightbox-next" aria-label="下一张">›</button>
    `;
    document.body.appendChild(lb);

    const imgEl = lb.querySelector('.lightbox-img');
    const textEl = lb.querySelector('.lightbox-text');
    const countEl = lb.querySelector('.lightbox-counter');
    let current = 0;

    const render = (idx) => {
      current = (idx + shots.length) % shots.length;
      const card = shots[current];
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption');
      imgEl.src = img.currentSrc || img.src;
      imgEl.alt = img.alt || '';
      textEl.textContent = cap ? cap.textContent.trim() : img.alt || '';
      countEl.textContent = `${current + 1} / ${shots.length}`;
    };

    const open = (idx) => {
      render(idx);
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    shots.forEach((card, idx) => {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.addEventListener('click', () => open(idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(idx);
        }
      });
    });

    lb.querySelector('.lightbox-close').addEventListener('click', close);
    lb.querySelector('.lightbox-prev').addEventListener('click', () => render(current - 1));
    lb.querySelector('.lightbox-next').addEventListener('click', () => render(current + 1));
    lb.addEventListener('click', (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') render(current - 1);
      if (e.key === 'ArrowRight') render(current + 1);
    });
  }
})();
