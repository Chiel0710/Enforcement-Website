document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.style.maxHeight = isOpen ? '0px' : mobileNav.scrollHeight + 'px';
    });
  }

  document.querySelectorAll('[data-accordion-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? '0px' : panel.scrollHeight + 'px';
      const icon = btn.querySelector('[data-accordion-icon]');
      if (icon) icon.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(45deg)';
    });
  });

  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('shadow-md', window.scrollY > 8);
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  initCursorSpotlight();
  initContactForm();
});

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-form-status');
  const submitBtn = form.querySelector('button[type="submit"]');

  function showStatus(kind, message) {
    status.textContent = message;
    status.classList.remove('hidden', 'bg-green/10', 'text-greenshade', 'bg-red-50', 'text-red-700');
    if (kind === 'ok') {
      status.classList.add('bg-green/10', 'text-greenshade');
    } else {
      status.classList.add('bg-red-50', 'text-red-700');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    submitBtn.disabled = true;
    submitBtn.textContent = 'Versturen...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({ ok: false }));

      if (res.ok && result.ok) {
        form.reset();
        showStatus('ok', 'Bedankt, uw bericht is verzonden. We nemen zo snel mogelijk contact met u op.');
      } else {
        showStatus('error', result.error || 'Versturen is mislukt. Probeer het later opnieuw of bel ons direct.');
      }
    } catch {
      showStatus('error', 'Versturen is mislukt door een verbindingsprobleem. Probeer het later opnieuw of bel ons direct.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Verzenden';
    }
  });
}

// Soft glow that tracks the pointer: green over dark-navy sections, navy-blue
// over white/light-grey sections — read live from the background under the cursor.
function initCursorSpotlight() {
  const el = document.getElementById('cursor-spotlight');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches) return;

  const DARK_RE = /^bg-(navydeep|navy)(\/\d+)?$/;
  const LIGHT_RE = /^bg-(white|offwhite)(\/\d+)?$/;
  const GREEN_ON_DARK = 'rgba(124, 179, 36, 0.30)';
  const BLUE_ON_LIGHT = 'rgba(0, 0, 100, 0.22)';

  function colorAt(x, y) {
    const stack = document.elementsFromPoint(x, y);
    for (const node of stack) {
      if (!node.classList) continue;
      for (const c of node.classList) {
        if (DARK_RE.test(c)) return GREEN_ON_DARK;
        if (LIGHT_RE.test(c)) return BLUE_ON_LIGHT;
      }
    }
    return null;
  }

  let raf = null;
  let lastX = 0;
  let lastY = 0;

  function update() {
    raf = null;
    const color = colorAt(lastX, lastY);
    el.style.setProperty('--sx', lastX + 'px');
    el.style.setProperty('--sy', lastY + 'px');
    if (color) {
      el.style.setProperty('--spot-color', color);
      el.classList.add('is-active');
    } else {
      el.classList.remove('is-active');
    }
  }

  window.addEventListener(
    'mousemove',
    (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (raf === null) raf = requestAnimationFrame(update);
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => el.classList.remove('is-active'));
}
