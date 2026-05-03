const clockEl = document.getElementById('clock');
const alarmTimeEl = document.getElementById('alarm-time');
const setBtnEl = document.getElementById('set-btn');
const statusEl = document.getElementById('alarm-status');
const stopBtnEl = document.getElementById('stop-btn');

let alarmTime = null;
let ringing = false;

// AudioContext で生成するビープ音（外部ファイル不要）
let audioCtx = null;
let beepInterval = null;

function getAudioContext() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playBeep() {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, ctx.currentTime);
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + 0.5);
}

function startRinging() {
  ringing = true;
  statusEl.textContent = '🔔 アラーム！';
  statusEl.className = 'alarm-status ringing';
  stopBtnEl.classList.remove('hidden');
  playBeep();
  beepInterval = setInterval(playBeep, 800);
}

function stopRinging() {
  ringing = false;
  clearInterval(beepInterval);
  beepInterval = null;
  alarmTime = null;
  alarmTimeEl.value = '';
  statusEl.textContent = 'アラームなし';
  statusEl.className = 'alarm-status';
  stopBtnEl.classList.add('hidden');
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateClock() {
  const now = new Date();
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  clockEl.textContent = `${h}:${m}:${s}`;

  if (alarmTime && !ringing) {
    const current = `${h}:${m}`;
    if (current === alarmTime && now.getSeconds() === 0) {
      startRinging();
    }
  }
}

setBtnEl.addEventListener('click', () => {
  const val = alarmTimeEl.value;
  if (!val) return;
  if (ringing) stopRinging();
  alarmTime = val;
  statusEl.textContent = `アラーム: ${val}`;
  statusEl.className = 'alarm-status active';
  stopBtnEl.classList.add('hidden');
});

stopBtnEl.addEventListener('click', stopRinging);

setInterval(updateClock, 1000);
updateClock();
