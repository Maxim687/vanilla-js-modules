/**
 * Universal Accordion module
 * Works with or without inner content wrapper
 * Optional height + opacity animation
 */
function initAccordion(options = {}) {
  const defaults = {
    containerSelector: '.accordion',
    itemSelector: '.accordion__item',
    triggerSelector: '.accordion__trigger',
    panelSelector: '.accordion__panel',
    contentSelector: '.accordion__content', // optional in HTML
    activeClass: 'is-open',
    allowMultiple: false,
    defaultOpen: 0, // number | number[] | null
    animation: true,
    duration: 250,
    onChange: null, // (index, isOpen, item) => {}
  };

  const config = { ...defaults, ...options };
  const container = document.querySelector(config.containerSelector);

  if (!container) {
    console.warn('Accordion: container not found');
    return null;
  }

  const items = Array.from(container.querySelectorAll(config.itemSelector));

  if (!items.length) {
    console.warn('Accordion: items not found');
    return null;
  }

  container.style.setProperty('--accordion-ms', `${config.duration}ms`);

  // Ensure each panel has a single content wrapper for stable height animation
  function ensureContentWrapper(panel) {
    const existing = panel.querySelector(config.contentSelector);
    if (existing) return existing;

    // If panel already has one element child that looks like a wrapper — use it
    if (panel.children.length === 1 && panel.children[0].nodeType === 1) {
      panel.children[0].classList.add(config.contentSelector.replace(/^\./, ''));
      return panel.children[0];
    }

    const wrapper = document.createElement('div');
    wrapper.className = config.contentSelector.replace(/^\./, '');

    while (panel.firstChild) {
      wrapper.appendChild(panel.firstChild);
    }

    panel.appendChild(wrapper);
    return wrapper;
  }

  const state = items.map((item) => {
    const trigger = item.querySelector(config.triggerSelector);
    const panel = item.querySelector(config.panelSelector);

    if (!trigger || !panel) {
      console.warn('Accordion: item missing trigger or panel');
      return null;
    }

    ensureContentWrapper(panel);

    // Base styles for animation
    panel.style.overflow = 'hidden';
    panel.style.height = '0px';
    panel.style.opacity = '0';
    if (config.animation) {
      panel.style.transition = `height ${config.duration}ms ease, opacity ${config.duration}ms ease`;
    } else {
      panel.style.transition = 'none';
    }

    trigger.setAttribute('aria-expanded', 'false');
    item.classList.remove(config.activeClass);

    return { item, trigger, panel };
  });

  function isOpen(index) {
    const entry = state[index];
    return entry ? entry.item.classList.contains(config.activeClass) : false;
  }

  function open(index) {
    const entry = state[index];
    if (!entry || isOpen(index)) return;

    if (!config.allowMultiple) {
      state.forEach((_, i) => {
        if (i !== index) close(i);
      });
    }

    const { item, trigger, panel } = entry;

    item.classList.add(config.activeClass);
    trigger.setAttribute('aria-expanded', 'true');

    if (config.animation) {
      // From 0 to full height
      panel.style.height = 'auto';
      const fullHeight = panel.scrollHeight;
      panel.style.height = '0px';
      panel.offsetHeight; // force reflow
      panel.style.height = `${fullHeight}px`;
      panel.style.opacity = '1';

      const onEnd = (e) => {
        if (e.propertyName !== 'height') return;
        if (isOpen(index)) {
          panel.style.height = 'auto'; // allow dynamic content after open
        }
        panel.removeEventListener('transitionend', onEnd);
      };
      panel.addEventListener('transitionend', onEnd);
    } else {
      panel.style.height = 'auto';
      panel.style.opacity = '1';
    }

    if (typeof config.onChange === 'function') {
      config.onChange(index, true, item);
    }
  }

  function close(index) {
    const entry = state[index];
    if (!entry || !isOpen(index)) return;

    const { item, trigger, panel } = entry;

    item.classList.remove(config.activeClass);
    trigger.setAttribute('aria-expanded', 'false');

    if (config.animation) {
      panel.style.height = `${panel.scrollHeight}px`;
      panel.offsetHeight; // force reflow
      panel.style.height = '0px';
      panel.style.opacity = '0';
    } else {
      panel.style.height = '0px';
      panel.style.opacity = '0';
    }

    if (typeof config.onChange === 'function') {
      config.onChange(index, false, item);
    }
  }

  function toggle(index) {
    if (isOpen(index)) close(index);
    else open(index);
  }

  function closeAll() {
    state.forEach((_, i) => close(i));
  }

  // Events
  state.forEach((entry, index) => {
    if (!entry) return;

    entry.trigger.addEventListener('click', () => toggle(index));

    entry.trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(index);
      }
    });
  });

  // Default open
  if (config.defaultOpen !== null && config.defaultOpen !== undefined) {
    const toOpen = Array.isArray(config.defaultOpen)
      ? config.defaultOpen
      : [config.defaultOpen];

    toOpen.forEach((i) => {
      if (typeof i === 'number' && i >= 0 && i < state.length) {
        open(i);
      }
    });
  }

  return {
    open,
    close,
    toggle,
    closeAll,
    getOpenIndexes: () =>
      state
        .map((entry, i) => (entry && isOpen(i) ? i : -1))
        .filter((i) => i !== -1),
  };
}

export default initAccordion;
