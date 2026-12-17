# Vanilla JS Modules

A small collection of **dependency-free** UI modules written in pure JavaScript.

Built for real projects and portfolio use: simple API, optional animation, no build step required.

## Modules

| Module | File | Description |
|--------|------|-------------|
| **Tabs** | `src/tabs.js` | Tab switching with optional fade animation |
| **Timer** | `src/timer.js` | Countdown to a deadline |
| **Form Simple** | `src/form-simple.js` | Form submit via `fetch` + callbacks |
| **Form Replace** | `src/form-replace.js` | Form submit + replace container with success/error UI |
| **Modal** | `src/modal.js` | Modal dialog (overlay, Escape, scroll lock) |
| **Accordion** | `src/accordion.js` | Expand/collapse panels with height animation |
| **Toast** | `src/toast.js` | Notification stack (info / success / error / warning) |

Shared animation styles: `src/fade.css`

## Features

- No dependencies (vanilla JS)
- ES modules (`import` / `export`)
- Configurable via options object
- Optional fade / height animations
- Public methods for programmatic control
- Works with your own HTML and CSS

## Quick start

```html
<script type="module">
  import initTabs from './src/tabs.js';

  initTabs({
    tabsSelector: '.tabs__btn',
    contentSelector: '.tabs__panel',
    parentSelector: '.tabs__nav',
  });
</script>
```

For modules that use fade animation, also include:

```html
<link rel="stylesheet" href="./src/fade.css" />
```

## Demo

Live demo: `https://maxim687.github.io/vanilla-js-modules/`

Run locally:

```bash
npm run demo
# or: npx serve demo
```

Open the local URL and try tabs, timer, accordion, forms, modal, and toasts.

Forms in the demo post to `https://httpbin.org/post` so `fetch` works without a backend.

## Usage examples

### Tabs

```js
import initTabs from './src/tabs.js';

const tabs = initTabs({
  tabsSelector: '.tabs__btn',
  contentSelector: '.tabs__panel',
  parentSelector: '.tabs__nav',
  activeIndex: 0,
  animation: true,
  fadeMs: 250,
  animationDirection: 'up', // up | down | left | right | none
  onChange: (index) => console.log(index),
});

// tabs.show(2);
```

### Timer

```js
import initTimer from './src/timer.js';

initTimer({
  selector: '#timer',
  daysSelector: '#days',
  hoursSelector: '#hours',
  minutesSelector: '#minutes',
  secondsSelector: '#seconds',
  deadline: '2027-01-01T00:00:00',
  onEnd: () => console.log('Done'),
});
```

### Form Simple

```js
import initFormSimple from './src/form-simple.js';

initFormSimple({
  formSelector: '.contact-form',
  endpoint: '/api/send',
  resetOnSuccess: true,
  onSuccess: (data) => console.log(data),
  onError: (err) => console.error(err),
});
```

Server response is parsed as **JSON** (`response.json()`).

### Form Replace

```js
import initFormReplace from './src/form-replace.js';

initFormReplace({
  formSelector: '.contact-form',
  containerSelector: '.form-card',
  endpoint: '/api/send',
  resultTimeout: 4000,
  successContent: `<div class="ok">Thank you!</div>`,
  errorContent: `<div class="err">Something went wrong</div>`,
});
```

### Modal

```js
import initModal from './src/modal.js';

const modal = initModal({
  modalSelector: '.modal',
  openSelector: '[data-reveal]',
  closeSelector: '[data-dismiss]',
  animation: true,
  // autoOpenDelay: 5000,
  // openOnScrollEnd: true,
});

// modal.open();
// modal.close();
```

### Accordion

```js
import initAccordion from './src/accordion.js';

initAccordion({
  containerSelector: '.accordion',
  defaultOpen: 0,
  allowMultiple: false,
  animation: true,
  duration: 250,
});
```

Recommended HTML:

```html
<div class="accordion">
  <div class="accordion__item">
    <button class="accordion__trigger" type="button">Title</button>
    <div class="accordion__panel">
      <div class="accordion__content">Content</div>
    </div>
  </div>
</div>
```

`.accordion__content` is optional — the module can wrap panel content automatically.

### Toast

```js
import initToast from './src/toast.js';

const toast = initToast({
  position: 'bottom-right', // top-left | top-center | top-right | bottom-*
  duration: 3000,
});

toast.success('Saved');
toast.error('Failed');
toast.info('Hint');
toast.warning('Check fields');
```

Style toasts with classes: `.toast`, `.toast--success`, `.toast--error`, `.toast__body`, `.toast__close`.

## Animation options

Used by Tabs, Form Replace, Modal (and similar idea in Accordion / Toast):

| Option | Default | Description |
|--------|---------|-------------|
| `animation` | `true` | Enable / disable animation |
| `fadeMs` / `duration` | `250` | Duration in ms |
| `animationOffset` | `8`–`12` | Translate distance in px |
| `animationDirection` | `'up'` | `up` \| `down` \| `left` \| `right` \| `none` |

## Project structure

```
├── src/           # modules
├── demo/          # live demo page
├── package.json
├── LICENSE
└── README.md
```

## Browser support

Modern browsers with ES modules support.

## License

MIT
