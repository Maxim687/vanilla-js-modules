import initTabs from './modules/tabs.js';
import initTimer from './modules/timer.js';
import initFormSimple from './modules/form-simple.js';
import initFormReplace from './modules/form-replace.js';
import initModal from './modules/modal.js';
import initAccordion from './modules/accordion.js';
import initToast from './modules/toast.js';

// 1. Timer — 10 days from now
const deadline = new Date();
deadline.setDate(deadline.getDate() + 10);

initTimer({
  selector: '#launch-timer',
  daysSelector: '#pixel-days',
  hoursSelector: '#pixel-hours',
  minutesSelector: '#pixel-minutes',
  secondsSelector: '#pixel-seconds',
  deadline: deadline.toISOString(),
  onEnd: () => console.log('Timer ended'),
});

// 2. Tabs
initTabs({
  tabsSelector: '.tabs__btn',
  contentSelector: '.tabs__panel',
  parentSelector: '.tabs__nav',
  activeClass: 'active',
  activeIndex: 0,
  animation: true,
  fadeMs: 250,
  animationOffset: 8,
  animationDirection: 'up',
});

// 3. Accordion
initAccordion({
  containerSelector: '.accordion',
  defaultOpen: 0,
  allowMultiple: false,
  animation: true,
  duration: 250,
});

// 4. Toast
const toast = initToast({
  position: 'bottom-right',
  duration: 3000,
  maxVisible: 4,
  animation: true,
});

// 5. Modal
const modal = initModal({
  modalSelector: '.modal',
  openSelector: '[data-reveal]',
  closeSelector: '[data-dismiss]',
  animation: true,
  fadeMs: 250,
  animationOffset: 10,
  animationDirection: 'up',
});

// Form inside modal
initFormSimple({
  formSelector: '#modal-form',
  endpoint: 'https://httpbin.org/post',
  showLoader: true,
  loaderText: 'Sending...',
  resetOnSuccess: true,
  onSuccess: () => {
    modal.close();
    toast.success('Message sent');
  },
  onError: () => toast.error('Failed to send'),
});

// 6. Form Replace
initFormReplace({
  formSelector: '.contact-form',
  containerSelector: '.form-card',
  closeSelector: '[data-form-close]',
  endpoint: 'https://httpbin.org/post',
  showLoader: true,
  loaderText: 'Sending...',
  resultTimeout: 4000,
  resetOnSuccess: true,
  resetOnError: false,
  animation: true,
  fadeMs: 250,
  successContent: `
    <div class="result result--success">
      <button class="result__close" type="button" data-form-close>&times;</button>
      <div class="result__icon">✓</div>
      <div class="result__title">Request received</div>
      <div class="result__text">We will get back to you within one business day.</div>
    </div>
  `,
  errorContent: `
    <div class="result result--error">
      <button class="result__close" type="button" data-form-close>&times;</button>
      <div class="result__icon">✕</div>
      <div class="result__title">Error</div>
      <div class="result__text">Something went wrong. Please try again later.</div>
    </div>
  `,
});

// 7. Form Simple + toast
initFormSimple({
  formSelector: '.simple-form',
  endpoint: 'https://httpbin.org/post',
  showLoader: true,
  loaderText: 'Saving...',
  resetOnSuccess: true,
  onSuccess: () => toast.success('You are subscribed!'),
  onError: () => toast.error('Subscription failed'),
});

document.getElementById('toast-info').addEventListener('click', () => {
  toast.info('Informational message');
});
document.getElementById('toast-ok').addEventListener('click', () => {
  toast.success('Operation successful');
});
document.getElementById('toast-err').addEventListener('click', () => {
  toast.error('Something went wrong', { duration: 4500 });
});
