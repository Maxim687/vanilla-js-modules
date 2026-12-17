/**
 * Universal Countdown Timer module
 * Vanilla JS, no dependencies
 */
function initTimer(options = {}) {
  const defaults = {
    selector: '.scoreboard',
    daysSelector: '#pixel-days',
    hoursSelector: '#pixel-hours',
    minutesSelector: '#pixel-minutes',
    secondsSelector: '#pixel-seconds',
    deadline: null,
    onEnd: null,
  };

  const config = { ...defaults, ...options };

  if (!config.deadline) {
    console.warn('Timer: deadline is required');
    return null;
  }

  const timer = document.querySelector(config.selector);
  if (!timer) {
    console.warn('Timer: timer element not found');
    return null;
  }

  const daysEl = timer.querySelector(config.daysSelector);
  const hoursEl = timer.querySelector(config.hoursSelector);
  const minutesEl = timer.querySelector(config.minutesSelector);
  const secondsEl = timer.querySelector(config.secondsSelector);

  function getTimeRemaining(endtime) {
    const timeMs = Date.parse(endtime) - Date.parse(new Date());

    if (timeMs <= 0) {
      return {
        total: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    return {
      total: timeMs,
      days: Math.floor(timeMs / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeMs / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((timeMs / (1000 * 60)) % 60),
      seconds: Math.floor((timeMs / 1000) % 60),
    };
  }

  function addZero(num) {
    return num >= 0 && num < 10 ? `0${num}` : num;
  }

  function updateTimer() {
    const time = getTimeRemaining(config.deadline);

    if (daysEl) daysEl.textContent = addZero(time.days);
    if (hoursEl) hoursEl.textContent = addZero(time.hours);
    if (minutesEl) minutesEl.textContent = addZero(time.minutes);
    if (secondsEl) secondsEl.textContent = addZero(time.seconds);

    if (time.total <= 0) {
      clearInterval(intervalId);

      if (typeof config.onEnd === 'function') {
        config.onEnd();
      }
    }
  }

  updateTimer();
  const intervalId = setInterval(updateTimer, 1000);

  return {
    stop: () => clearInterval(intervalId),
    update: updateTimer,
  };
}

export default initTimer;
