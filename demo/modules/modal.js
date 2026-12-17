/**
 * Universal Modal module
 * Optional fade animation
 */
function initModal(options = {}) {
  const defaults = {
    modalSelector: '.modal',
    openSelector: '[data-reveal]',
    closeSelector: '[data-dismiss]',

    autoOpenDelay: null,
    openOnScrollEnd: false,

    onOpen: null,
    onClose: null,

    // Animation (optional)
    animation: true,
    fadeMs: 250,
    animationOffset: 10,
    animationDirection: 'up',
  };

  const config = { ...defaults, ...options };
  const modal = document.querySelector(config.modalSelector);

  if (!modal) {
    console.warn('Modal: modal not found');
    return null;
  }

  if (config.animation) {
    modal.classList.add('fade');
  }

  const openBtns = document.querySelectorAll(config.openSelector);
  const closeBtns = document.querySelectorAll(config.closeSelector);

  let isOpen = false;
  let autoOpenTimer = null;

  function getScrollbarWidth() {
    const div = document.createElement('div');
    div.style.width = '50px';
    div.style.height = '50px';
    div.style.overflowY = 'scroll';
    div.style.visibility = 'hidden';
    document.body.appendChild(div);
    const width = div.offsetWidth - div.clientWidth;
    div.remove();
    return width;
  }

  const scrollbarWidth = getScrollbarWidth();

  function getOffsets() {
    const o = config.animationOffset;
    switch (config.animationDirection) {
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

  function applyAnimationVars() {
    const { x, y } = getOffsets();
    modal.style.setProperty('--fade-ms', `${config.fadeMs}ms`);
    modal.style.setProperty('--fade-offset-x', x);
    modal.style.setProperty('--fade-offset-y', y);
  }

  function hide(element, afterHide) {
    if (!config.animation) {
      element.hidden = true;
      if (typeof afterHide === 'function') afterHide();
      return;
    }

    applyAnimationVars();
    element.classList.add('is-hiding');

    setTimeout(() => {
      element.hidden = true;
      if (typeof afterHide === 'function') afterHide();
    }, config.fadeMs);
  }

  function show(element) {
    if (!config.animation) {
      element.hidden = false;
      element.classList.remove('is-hiding');
      return;
    }

    applyAnimationVars();
    element.hidden = false;
    element.classList.add('is-hiding');

    setTimeout(() => {
      element.classList.remove('is-hiding');
    }, 20);
  }

  function open() {
    if (isOpen) return;
    isOpen = true;

    document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.classList.add('is-modal-open');

    show(modal);

    if (autoOpenTimer) {
      clearTimeout(autoOpenTimer);
      autoOpenTimer = null;
    }

    if (typeof config.onOpen === 'function') {
      config.onOpen();
    }
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;

    hide(modal, () => {
      document.body.style.paddingRight = '';
      document.body.classList.remove('is-modal-open');
    });

    if (typeof config.onClose === 'function') {
      config.onClose();
    }
  }

  openBtns.forEach((btn) => btn.addEventListener('click', open));
  closeBtns.forEach((btn) => btn.addEventListener('click', close));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isOpen) close();
  });

  if (typeof config.autoOpenDelay === 'number' && config.autoOpenDelay > 0) {
    autoOpenTimer = setTimeout(open, config.autoOpenDelay);
  }

  if (config.openOnScrollEnd) {
    function onScrollEnd() {
      const reachedBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 10;

      if (reachedBottom) {
        open();
        window.removeEventListener('scroll', onScrollEnd);
      }
    }
    window.addEventListener('scroll', onScrollEnd);
  }

  return {
    open,
    close,
    isOpen: () => isOpen,
  };
}

export default initModal;
