(() => {
  'use strict';

  const DURATION_MS = 30_000;
  const messages = [
    { at: 0, text: 'Preparing your very serious audit…' },
    { at: 3, text: 'Checking how many times you said “I’m just browsing”…' },
    { at: 8, text: 'Calculating transport money that mysteriously disappeared…' },
    { at: 14, text: 'Reviewing your “small treat” transactions…' },
    { at: 20, text: 'Consulting the Ministry of December Expenses…' },
    { at: 25, text: 'Cross-checking vibes with the Committee of Last-minute Plans…' },
    { at: 29, text: 'Final calculation. Please remain financially calm…' }
  ];
  const checks = [
    'Searching the national archive for “I’ll save next month”…',
    'Counting emergency snacks and spontaneous suya stops…',
    'Measuring the distance between payday and “where did it go?”…',
    'Checking whether your December budget saw December coming…'
  ];

  const fill = document.getElementById('progress-fill');
  const track = document.getElementById('progress-track');
  const percent = document.getElementById('percent');
  const status = document.getElementById('status');
  const log = document.getElementById('audit-log');
  const auditArea = document.getElementById('audit-area');
  const reveal = document.getElementById('reveal');
  const shareButton = document.getElementById('share-button');
  const shareFeedback = document.getElementById('share-feedback');
  const soundButton = document.getElementById('sound-button');

  let startedAt = performance.now();
  let lastMessageIndex = -1;
  let lastCheckIndex = -1;
  let completed = false;

  function addCheck(text) {
    const item = document.createElement('li');
    item.textContent = text;
    log.append(item);
    while (log.children.length > 3) log.firstElementChild.remove();
  }

  function update(now) {
    if (completed) return;
    const elapsed = Math.min(now - startedAt, DURATION_MS);
    const seconds = elapsed / 1000;
    const value = Math.floor((elapsed / DURATION_MS) * 100);
    fill.style.width = `${value}%`;
    percent.textContent = `${value}%`;
    track.setAttribute('aria-valuenow', String(value));

    const messageIndex = messages.reduce((found, message, index) => seconds >= message.at ? index : found, 0);
    if (messageIndex !== lastMessageIndex) {
      status.textContent = messages[messageIndex].text;
      lastMessageIndex = messageIndex;
    }

    const checkIndex = Math.min(Math.floor(seconds / 6), checks.length - 1);
    if (seconds >= 2 && checkIndex !== lastCheckIndex) {
      if (log.lastElementChild) log.lastElementChild.classList.add('done');
      addCheck(checks[checkIndex]);
      lastCheckIndex = checkIndex;
    }

    if (elapsed >= DURATION_MS) {
      completeAudit();
      return;
    }
    window.requestAnimationFrame(update);
  }

  function completeAudit() {
    completed = true;
    fill.style.width = '100%';
    percent.textContent = '100%';
    track.setAttribute('aria-valuenow', '100');
    status.textContent = 'Audit complete. Your financial reputation is… pending.';
    auditArea.classList.add('finished');
    reveal.classList.remove('hidden');
    reveal.focus({ preventScroll: true });
  }

  async function sharePrank() {
    const shareData = {
      title: '2026 Spending Wisdom Audit',
      text: 'I just completed a very serious Nigerian end-of-year spending audit 😭 Your turn:',
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        shareFeedback.textContent = 'Share sheet opened — send it to someone who needs an audit 😭';
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        shareFeedback.textContent = 'Prank link copied. Drop it in your friend’s chat 😭';
      } else {
        shareFeedback.textContent = `Copy this link to share: ${shareData.url}`;
      }
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      shareFeedback.textContent = `Copy this link to share: ${shareData.url}`;
    }
  }

  function playAuditSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      shareFeedback.textContent = 'This browser does not support the optional sound effect.';
      return;
    }
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(990, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.36);
    oscillator.addEventListener('ended', () => context.close(), { once: true });
    soundButton.textContent = 'Play audit sound again ♪';
  }

  shareButton.addEventListener('click', sharePrank);
  soundButton.addEventListener('click', playAuditSound);
  window.requestAnimationFrame(update);
})();
