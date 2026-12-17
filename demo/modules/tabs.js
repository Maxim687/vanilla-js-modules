/**
 * Universal Tabs module
 * Optional fade animation
 */
function initTabs(options = {}) {
  const defaults = {
    tabsSelector: '.menu-item',
    contentSelector: '.panel',
    parentSelector: '.menu',
    activeClass: 'active',
    activeIndex: 0,
    onChange: null,

    // Animation (optional)
    animation: true,
    fadeMs: 250,
    animationOffset: 8,
    animationDirection: 'up', // 'up' | 'down' | 'left' | 'right' | 'none'
  };

  const config = { ...defaults, ...options };

  const tabsParent = document.querySelector(config.parentSelector);
  const tabs = document.querySelectorAll(config.tabsSelector);
  const contents = document.querySelectorAll(config.contentSelector);

  if (!tabsParent || !tabs.length || !contents.length) {
    console.warn('Tabs: required elements not found');
    return null;
  }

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

  function applyAnimationVars(element) {
    const { x, y } = getOffsets();
    element.style.setProperty('--fade-ms', `${config.fadeMs}ms`);
    element.style.setProperty('--fade-offset-x', x);
    element.style.setProperty('--fade-offset-y', y);
  }

  function hide(element, afterHide) {
    if (!config.animation) {
      element.hidden = true;
      if (typeof afterHide === 'function') afterHide();
      return;
    }

    applyAnimationVars(element);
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

    applyAnimationVars(element);
    element.hidden = false;
    element.classList.add('is-hiding');

    setTimeout(() => {
      element.classList.remove('is-hiding');
    }, 20);
  }

  contents.forEach((panel, i) => {
    if (config.animation) panel.classList.add('fade');
    applyAnimationVars(panel);

    if (i === config.activeIndex) {
      panel.hidden = false;
      tabs[i].classList.add(config.activeClass);
    } else {
      panel.hidden = true;
      tabs[i].classList.remove(config.activeClass);
    }
  });

  let currentIndex = config.activeIndex;
  let isAnimating = false;

  function switchTo(index) {
    if (index === currentIndex || isAnimating) return;
    if (index < 0 || index >= contents.length) return;

    isAnimating = true;

    tabs[currentIndex].classList.remove(config.activeClass);
    tabs[index].classList.add(config.activeClass);

    const prev = contents[currentIndex];
    const next = contents[index];

    hide(prev, () => {
      show(next);
      currentIndex = index;
      isAnimating = false;

      if (typeof config.onChange === 'function') {
        config.onChange(index, tabs[index], next);
      }
    });
  }

  tabsParent.addEventListener('click', (event) => {
    const target = event.target.closest(config.tabsSelector);
    if (!target) return;

    tabs.forEach((item, i) => {
      if (target === item) switchTo(i);
    });
  });

  return {
    show: switchTo,
    getActiveIndex: () => currentIndex,
  };
}

export default initTabs;
