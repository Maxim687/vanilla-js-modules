/**
 * Advanced form module
 * Replaces container content with success/error message
 * Optional fade animation
 */
function initFormReplace(options = {}) {
  const defaults = {
    formSelector: '.contact-form',
    containerSelector: '.card',
    closeSelector: '[data-form-close]',
    endpoint: 'server.php',
    showLoader: true,
    loaderText: 'Sending...',
    loaderClass: 'form-loader',
    successContent: null,
    errorContent: null,
    resultTimeout: 4000,
    resetOnSuccess: true,
    resetOnError: false,
    onSuccess: null,
    onError: null,
    onFinally: null,

    // Animation (optional)
    animation: true,
    fadeMs: 250,
    animationOffset: 8,
    animationDirection: 'up',
  };

  const config = { ...defaults, ...options };

  const form = document.querySelector(config.formSelector);
  const container = document.querySelector(config.containerSelector);

  if (!form || !container) {
    console.warn('FormReplace: form or container not found');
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

  const originalWrapper = document.createElement('div');
  originalWrapper.className = config.animation ? 'form-original fade' : 'form-original';
  applyAnimationVars(originalWrapper);

  while (container.firstChild) {
    originalWrapper.appendChild(container.firstChild);
  }
  container.appendChild(originalWrapper);

  const resultWrapper = document.createElement('div');
  resultWrapper.className = config.animation
    ? 'form-result-wrapper fade'
    : 'form-result-wrapper';
  resultWrapper.hidden = true;
  applyAnimationVars(resultWrapper);
  container.appendChild(resultWrapper);

  let timerId = null;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let loader = null;

    if (config.showLoader) {
      loader = document.createElement('div');
      loader.className = config.loaderClass;
      loader.textContent = config.loaderText;
      form.append(loader);
    }

    const formData = new FormData(form);

    fetch(config.endpoint, {
      method: 'POST',
      body: formData,
      headers: {
        Accept: 'application/json',
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error('Network or server error');
        return response.json();
      })
      .then((data) => {
        if (config.resetOnSuccess) form.reset();
        showResult(config.successContent, data);
        if (typeof config.onSuccess === 'function') config.onSuccess(data);
      })
      .catch((err) => {
        if (config.resetOnError) form.reset();
        showResult(config.errorContent, err);
        if (typeof config.onError === 'function') config.onError(err);
      })
      .finally(() => {
        if (loader) loader.remove();
        if (typeof config.onFinally === 'function') config.onFinally();
      });
  });

  function showResult(content, payload) {
    resultWrapper.innerHTML = '';

    if (typeof content === 'function') {
      const result = content(payload);
      if (typeof result === 'string') {
        resultWrapper.innerHTML = result;
      } else if (result instanceof HTMLElement) {
        resultWrapper.append(result);
      }
    } else if (typeof content === 'string') {
      resultWrapper.innerHTML = content;
    }

    hide(originalWrapper, () => {
      show(resultWrapper);
    });

    const closeBtn = resultWrapper.querySelector(config.closeSelector);
    if (closeBtn) {
      closeBtn.addEventListener('click', restore, { once: true });
    }

    clearTimeout(timerId);
    timerId = setTimeout(restore, config.resultTimeout);
  }

  function restore() {
    clearTimeout(timerId);

    hide(resultWrapper, () => {
      resultWrapper.innerHTML = '';
      show(originalWrapper);
    });
  }

  return {
    showResult,
    restore,
  };
}

export default initFormReplace;
