/**
 * Simple form submit module
 * Sends the form and handles success/error callbacks
 */
function initFormSimple(options = {}) {
  const defaults = {
    formSelector: '.contact-form',
    endpoint: 'server.php',
    showLoader: true,
    loaderText: 'Sending...',
    loaderClass: 'form-loader',
    resetOnSuccess: true,
    resetOnError: false,
    onSuccess: null,
    onError: null,
    onFinally: null,
  };

  const config = { ...defaults, ...options };
  const form = document.querySelector(config.formSelector);

  if (!form) {
    console.warn('FormSimple: form not found');
    return null;
  }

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
        if (typeof config.onSuccess === 'function') config.onSuccess(data);
      })
      .catch((err) => {
        if (config.resetOnError) form.reset();
        if (typeof config.onError === 'function') config.onError(err);
      })
      .finally(() => {
        if (loader) loader.remove();
        if (typeof config.onFinally === 'function') config.onFinally();
      });
  });

  return {
    form,
  };
}

export default initFormSimple;
