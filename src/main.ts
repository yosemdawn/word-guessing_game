// 英语单词列表
const WORDS = [
  'range', 'typical', 'fade', 'commercial', 'belief', 'ceremony',
  'origin', 'figure', 'occasion', 'atmosphere', 'lunar', 'eve',
  'envelopre', 'merry', 'respect', 'clap', 'crief', 'absolutely', 'represent'
];

// 游戏配置
const TIME_PER_WORD = 30; // 每题30秒

// 游戏状态
interface GameState {
  currentIndex: number;
  timeLeft: number;
  timer: number | null;
  gameMode: 'start' | 'playing';
  shuffledWord: string;
}

let state: GameState = {
  currentIndex: 0,
  timeLeft: TIME_PER_WORD,
  timer: null,
  gameMode: 'start',
  shuffledWord: ''
};

// 打乱字母
function shuffleWord(word: string): string {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  const shuffled = letters.join('');
  return shuffled === word ? shuffleWord(word) : shuffled;
}

// 开始界面
function renderStartScreen(): string {
  return `
    <div class="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
      <div class="max-w-3xl w-full">
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/25 text-center">
          <h1 class="text-5xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
            英语猜词大赛
          </h1>
          <p class="text-2xl text-purple-100 mb-10">一人描述，一人猜词</p>

          <div class="bg-white/10 rounded-2xl p-6 mb-8 text-left">
            <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <span>👥</span> 游戏规则
            </h2>
            <ul class="space-y-4 text-purple-100 text-lg">
              <li class="flex items-start gap-3">
                <span class="text-2xl">1️⃣</span>
                <span>屏幕展示单词，<strong class="text-yellow-300">描述者</strong>看完后开始描述</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">2️⃣</span>
                <span><strong class="text-green-300">猜词者</strong>在线下说出答案</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">3️⃣</span>
                <span>每题限时 <strong class="text-yellow-300">${TIME_PER_WORD} 秒</strong></span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">4️⃣</span>
                <span>共 <strong class="text-yellow-300">${WORDS.length}</strong> 个单词</span>
              </li>
            </ul>
          </div>

          <div class="bg-blue-500/30 rounded-xl p-4 mb-8">
            <p class="text-blue-200 text-lg">
              💡 猜词者不能看屏幕，只能听描述者说话来猜！
            </p>
          </div>

          <button
            id="start-btn"
            class="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-2xl font-bold py-5 px-8 rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all"
          >
            开始游戏
          </button>
        </div>
      </div>
    </div>
  `;
}

// 游戏界面
function renderGameScreen(): string {
  const currentWord = WORDS[state.currentIndex];
  const progress = ((state.currentIndex) / WORDS.length) * 100;
  const timerColor = state.timeLeft <= 10 ? 'text-red-400' : 'text-green-400';

  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-800 to-pink-800 flex flex-col items-center justify-center p-4">
      <!-- 顶部进度 -->
      <div class="w-full max-w-3xl mb-6">
        <div class="flex justify-between items-center text-white mb-3">
          <div class="text-xl">
            <span class="opacity-70">第</span>
            <span class="text-2xl font-bold">${state.currentIndex + 1}</span>
            <span class="opacity-70">/ ${WORDS.length}</span>
          </div>
          <div class="text-xl ${timerColor} font-bold">
            ${state.timeLeft}s
          </div>
        </div>
        <div class="w-full bg-white/20 rounded-full h-2">
          <div class="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all" style="width: ${progress}%"></div>
        </div>
      </div>

      <!-- 单词卡片 -->
      <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-12 shadow-2xl border border-white/20 text-center">
        <p class="text-purple-200 text-xl mb-6">这个单词是：</p>

        <div class="mb-8">
          <div class="inline-block bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-6xl md:text-7xl font-bold px-12 py-6 rounded-2xl shadow-xl mb-6 tracking-wider">
            ${currentWord}
          </div>
        </div>

        <div class="bg-white/10 rounded-xl p-4 mb-6">
          <p class="text-purple-200 mb-3">打乱的字母（辅助描述）：</p>
          <div class="flex justify-center gap-2 flex-wrap">
            ${state.shuffledWord.split('').map(letter => `
              <span class="bg-white/20 text-white text-2xl px-3 py-1 rounded-lg font-mono tracking-widest">${letter.toUpperCase()}</span>
            `).join('')}
          </div>
        </div>

        <div class="text-purple-200">
          <span class="opacity-70">字母数量：</span>
          <span class="text-yellow-300 font-bold text-xl">${currentWord.length}</span>
        </div>
      </div>

      <!-- 底部提示 -->
      <div class="mt-6 text-purple-200 text-center">
        <p class="text-lg">⏱️ ${TIME_PER_WORD} 秒后自动进入下一题</p>
        <p class="text-sm opacity-70 mt-2">猜词者在线下说出答案，描述者开始描述吧！</p>
      </div>
    </div>
  `;
}

// 渲染
function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  switch (state.gameMode) {
    case 'start':
      app.innerHTML = renderStartScreen();
      attachStartListeners();
      break;
    case 'playing':
      app.innerHTML = renderGameScreen();
      break;
  }
}

// 事件
function attachStartListeners(): void {
  const btn = document.getElementById('start-btn');
  btn?.addEventListener('click', startGame);
}

// 开始
function startGame(): void {
  state.currentIndex = 0;
  state.gameMode = 'playing';
  loadWord();
}

// 加载单词
function loadWord(): void {
  state.shuffledWord = shuffleWord(WORDS[state.currentIndex]);
  state.timeLeft = TIME_PER_WORD;
  render();
  startTimer();
}

// 计时器
function startTimer(): void {
  if (state.timer) clearInterval(state.timer);

  state.timer = window.setInterval(() => {
    state.timeLeft--;

    // 更新计时器显示
    const timerEl = document.querySelector('.min-h-screen > .w-full.max-w-3xl .text-xl.font-bold');
    if (timerEl) {
      timerEl.textContent = `${state.timeLeft}s`;
      timerEl.className = `text-xl font-bold ${state.timeLeft <= 10 ? 'text-red-400' : 'text-green-400'}`;
    }

    // 进度条
    const progress = ((state.currentIndex) / WORDS.length) * 100;
    const progressBar = document.querySelector('.bg-white\\/20.h-2 > div');
    if (progressBar) {
      (progressBar as HTMLElement).style.width = `${progress}%`;
    }

    if (state.timeLeft <= 0) {
      nextWord();
    }
  }, 1000);
}

// 下一题
function nextWord(): void {
  if (state.timer) clearInterval(state.timer);

  state.currentIndex++;

  if (state.currentIndex >= WORDS.length) {
    // 游戏结束
    renderEndScreen();
  } else {
    loadWord();
  }
}

// 结束界面
function renderEndScreen(): string {
  return `
    <div class="min-h-screen bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 flex items-center justify-center p-4">
      <div class="max-w-3xl w-full">
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/25 text-center">
          <div class="text-8xl mb-6">🎉</div>
          <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">游戏结束！</h1>
          <p class="text-2xl text-emerald-200 mb-10">全部 ${WORDS.length} 个单词已完成</p>

          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4">📝 单词回顾</h2>
            <div class="grid grid-cols-3 md:grid-cols-4 gap-3">
              ${WORDS.map((word, i) => `
                <div class="bg-white/10 rounded-lg p-3">
                  <div class="text-white/50 text-sm">${i + 1}</div>
                  <div class="text-emerald-300 font-bold">${word}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <button
            id="restart-btn"
            class="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-2xl font-bold py-4 px-8 rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all"
          >
            再来一局
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderEndScreenWithResult(): void {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = renderEndScreen();
    const btn = document.getElementById('restart-btn');
    btn?.addEventListener('click', resetGame);
  }
}

// 重置
function resetGame(): void {
  state.gameMode = 'start';
  render();
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  render();
});
