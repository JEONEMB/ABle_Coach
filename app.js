const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const modeContent = {
  hearing: { label: '큰 글자 안내', title: '머스타드를 넣어 주세요', description: '노란색 머스타드 병은 <strong>왼쪽 앞 · 10시 방향</strong>에 있어요.' },
  visual: { label: '음성 · 방향 안내' },
  developmental: { label: '쉬운 단계 안내' },
};

let currentMode = 'hearing';
let completed = false;
let toastTimer;

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function showToast(message) {
  const toast = $('#toast');
  $('p', toast).textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function speakGuide() {
  const player = $('#visual-player');
  player.classList.remove('finished');
  $('#voice-state').textContent = '음성 안내 재생 중';
  const finish = () => {
    player.classList.add('finished');
    $('#voice-state').textContent = '음성 안내 완료 · 다시 들으려면 ▶';
  };
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance('머스타드는 왼쪽 앞, 10시 방향에 있습니다. 노란색 병을 찾아 주세요.');
    utterance.lang = 'ko-KR';
    utterance.rate = .82;
    utterance.onend = finish;
    speechSynthesis.speak(utterance);
  } else setTimeout(finish, 2800);
}

$('.mode-selector').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-mode]');
  if (!button) return;
  currentMode = button.dataset.mode;
  document.body.classList.remove('mode-hearing', 'mode-visual', 'mode-developmental');
  document.body.classList.add(`mode-${currentMode}`);
  $$('.mode-selector button').forEach((item) => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  $('#guide-mode-label').textContent = modeContent[currentMode].label;
  if (currentMode === 'hearing') {
    $('#guide-title').textContent = modeContent.hearing.title;
    $('#guide-description').innerHTML = modeContent.hearing.description;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  if (currentMode === 'visual') speakGuide();
  if (currentMode === 'developmental' && 'speechSynthesis' in window) speechSynthesis.cancel();
  showToast(`${$('strong', button).textContent}장애 안내로 변경했습니다.`);
});

$('#play-voice').addEventListener('click', speakGuide);

$('#complete-step').addEventListener('click', () => {
  if (completed) return showToast('현재 레시피의 마지막 단계입니다.');
  completed = true;
  const sauce = $('#sauce-step');
  sauce.classList.remove('current', 'error');
  sauce.classList.add('done');
  $('small', sauce).textContent = '머스타드 확인';
  $('i', sauce).textContent = '✓';
  const packing = $('#packing-step');
  packing.classList.add('current', 'next');
  $('small', packing).textContent = '현재 단계';
  $('#current-step-number').textContent = '6';
  $('#progress-bar').style.width = '100%';
  $('#guide-mode-label').textContent = '다음 단계';
  $('#guide-title').textContent = '샌드위치를 포장해 주세요';
  $('#guide-description').textContent = '포장지를 펼치고 샌드위치를 가운데에 놓아 주세요.';
  $('#complete-step').innerHTML = '<span>✓</span> 확인했어요';
  showToast('5단계를 완료했습니다. 포장 단계로 이동합니다.');
});

updateClock();
setInterval(updateClock, 30000);

const previewMode = new URLSearchParams(location.search).get('mode');
if (modeContent[previewMode]) $(`.mode-selector button[data-mode="${previewMode}"]`).click();
