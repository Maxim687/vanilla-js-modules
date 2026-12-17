/**
 * Universal Toast / Notification module
 * Stack of temporary messages
 */
function initToast(options = {}) {
  const defaults = {
    containerSelector: null, // if null — create automatically
    position: 'bottom-right', // top-left | top-center | top-right | bottom-left | bottom-center | bottom-right
    duration: 3000, // ms, 0 = no auto-close
    maxVisible: 5,
    animation: true,
    fadeMs: 250,
    animationOffset: 12,
    animationDirection: 'up', // depends on position somewhat
    closeOnClick: true,
    pauseOnHover: true,
  };

  const config = { ...defaults, ...options };

  // Container
  let container = config.containerSelector
    ? document.querySelector(config.containerSelector)
    : null;

  if (!container) {
    container = document.createElement('div');
    container.className = `toast-container toast-container--${config.position}`;
    document.body.appendChild(container);
  } else {
    container.classList.add(`toast-container--${config.position}`);
  }

  const toasts = new Set();

  function getOffsets() {
    const o = config.animationOffset;
    // Default direction based on position if user left 'up'
    let dir = config.animationDirection;
    if (dir === 'auto') {
      dir = config.position.startsWith('top') ? 'down' : 'up';
    }
    switch (dir) {
      case 'down':
        return { x: '0px', y: `-${o}px` };
      case 'left':
        return { x: `${o}px`, y: '0px' };
      case 'right':
        return { x: `-${o}px`, y: '0px' };
      case 'none':
        return { x: '0px', y: '0px' };
      case 'up':
      default:
        return { x: '0px', y: `${o}px` };
    }
  }

  function applyAnimVars(el) {
    const { x, y } = getOffsets();
    el.style.setProperty('--fade-ms', `${config.fadeMs}ms`);
    el.style.setProperty('--fade-offset-x', x);
    el.style.setProperty('--fade-offset-y', y);
  }

  function show(message, opts = {}) {
    const settings = {
      type: 'info', // info | success | error | warning
      duration: config.duration,
      closeOnClick: config.closeOnClick,
      html: false,
      ...opts,
    };

    // Limit stack
    while (toasts.size >= config.maxVisible) {
      const oldest = toasts.values().next().value;
      if (oldest) hide(oldest);
      else break;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast--${settings.type}`;
    if (config.animation) toast.classList.add('fade');
    applyAnimVars(toast);

    const body = document.createElement('div');
    body.className = 'toast__body';
    if (settings.html) body.innerHTML = message;
    else body.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast__close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML = '&times;';

    toast.appendChild(body);
    toast.appendChild(closeBtn);
    container.appendChild(toast);
    toasts.add(toast);

    // Enter animation
    if (config.animation) {
      toast.classList.add('is-hiding');
      toast.offsetHeight;
      requestAnimationFrame(() => {
        toast.classList.remove('is-hiding');
      });
    }

    let timerId = null;
    let remaining = settings.duration;
    let startedAt = Date.now();

    function startTimer() {
      if (!settings.duration || settings.duration <= 0) return;
      startedAt = Date.now();
      timerId = setTimeout(() => hide(toast), remaining);
    }

    function pauseTimer() {
      if (!timerId) return;
      clearTimeout(timerId);
      timerId = null;
      remaining -= Date.now() - startedAt;
    }

    function resumeTimer() {
      if (settings.duration > 0 && remaining > 0) startTimer();
    }

    if (settings.duration > 0) startTimer();

    if (config.pauseOnHover && settings.duration > 0) {
      toast.addEventListener('mouseenter', pauseTimer);
      toast.addEventListener('mouseleave', resumeTimer);
    }

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hide(toast);
    });

    if (settings.closeOnClick) {
      toast.addEventListener('click', () => hide(toast));
    }

    function hide(el) {
      if (!toasts.has(el)) return;
      toasts.delete(el);
      if (timerId) clearTimeout(timerId);

      if (config.animation) {
        applyAnimVars(el);
        el.classList.add('is-hiding');
        setTimeout(() => {
          el.remove();
        }, config.fadeMs);
      } else {
        el.remove();
      }
    }

    return {
      close: () => hide(toast),
      el: toast,
    };
  }

  return {
    show,
    success: (msg, opts = {}) => show(msg, { ...opts, type: 'success' }),
    error: (msg, opts = {}) => show(msg, { ...opts, type: 'error' }),
    warning: (msg, opts = {}) => show(msg, { ...opts, type: 'warning' }),
    info: (msg, opts = {}) => show(msg, { ...opts, type: 'info' }),
    clear: () => {
      [...toasts].forEach((t) => {
        toasts.delete(t);
        t.remove();
      });
    },
  };
}

export default initToast;
