// 英语单词列表（含中文翻译）
const WORDS = [
  { word: 'range', translation: '范围；山脉；射程' },
  { word: 'typical', translation: '典型的；特有的' },
  { word: 'fade', translation: '褪色；逐渐消失' },
  { word: 'commercial', translation: '商业的；广告' },
  { word: 'belief', translation: '信念；相信' },
  { word: 'ceremony', translation: '仪式；典礼' },
  { word: 'origin', translation: '起源；出身' },
  { word: 'figure', translation: '数字；人物；身材' },
  { word: 'occasion', translation: '场合；时机' },
  { word: 'atmosphere', translation: '大气；气氛' },
  { word: 'lunar', translation: '月亮的；阴历的' },
  { word: 'eve', translation: '前夕；前夜' },
  { word: 'envelopre', translation: '信封；包裹' },
  { word: 'merry', translation: '愉快的；欢乐的' },
  { word: 'respect', translation: '尊敬；尊重' },
  { word: 'clap', translation: '鼓掌；拍手' },
  { word: 'crief', translation: '悲痛；悲伤' },
  { word: 'absolutely', translation: '绝对地；当然' },
  { word: 'represent', translation: '代表；表示' }
];

// 游戏配置
const GAME_TIME = 60; // 总共60秒

// 游戏状态
interface GameState {
  shuffledWords: typeof WORDS;
  currentIndex: number;
  timeLeft: number;
  timer: number | null;
  gameMode: 'start' | 'playing';
  showTranslation: boolean;
}

let state: GameState = {
  shuffledWords: [],
  currentIndex: 0,
  timeLeft: GAME_TIME,
  timer: null,
  gameMode: 'start',
  showTranslation: false
};

// 随机打乱单词顺序
function shuffleWords(): typeof WORDS {
  const shuffled = [...WORDS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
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
                <span>游戏共 <strong class="text-yellow-300">${GAME_TIME} 秒</strong>，自己控制节奏</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">4️⃣</span>
                <span>共 <strong class="text-yellow-300">${WORDS.length}</strong> 个单词（随机顺序）</span>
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
  const current = state.shuffledWords[state.currentIndex];
  const progress = (state.currentIndex / state.shuffledWords.length) * 100;
  const timerColor = state.timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400';

  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-800 to-pink-800 flex flex-col items-center justify-center p-4">
      <!-- 顶部信息 -->
      <div class="w-full max-w-3xl mb-6">
        <div class="flex justify-between items-center text-white mb-3">
          <div class="text-xl">
            <span class="opacity-70">单词</span>
            <span class="text-2xl font-bold">${state.currentIndex + 1}</span>
            <span class="opacity-70">/ ${state.shuffledWords.length}</span>
          </div>
          <div class="text-3xl ${timerColor} font-bold">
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

        <div class="mb-6">
          <div class="inline-block bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-6xl md:text-7xl font-bold px-12 py-6 rounded-2xl shadow-xl tracking-wider">
            ${current.word}
          </div>
        </div>

        <!-- 翻译显示 -->
        <div id="translation-box" class="${state.showTranslation ? 'block' : 'hidden'} mb-6">
          <div class="bg-blue-500/40 rounded-xl px-6 py-4">
            <p class="text-blue-200 text-xl font-bold">${current.translation}</p>
          </div>
        </div>

        <div class="text-purple-200">
          <span class="opacity-70">字母数量：</span>
          <span class="text-yellow-300 font-bold text-xl">${current.word.length}</span>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="mt-8 w-full max-w-3xl flex justify-end gap-4">
        <button
          id="translate-btn"
          class="bg-blue-500 hover:bg-blue-600 text-white text-xl font-bold py-4 px-10 rounded-xl shadow-lg transition-all hover:scale-105"
        >
          📖 显示翻译
        </button>
        <button
          id="skip-btn"
          class="bg-white/20 hover:bg-white/30 text-white text-xl font-bold py-4 px-10 rounded-xl border border-white/30 transition-all hover:scale-105"
        >
          跳过 →
        </button>
      </div>

      <!-- 提示 -->
      <div class="mt-6 text-purple-200 text-center">
        <p class="text-sm opacity-70">猜词者在线下说出答案，描述者开始描述吧！</p>
      </div>
    </div>
  `;
}

// 渲染
function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  if (state.gameMode === 'start') {
    app.innerHTML = renderStartScreen();
    attachStartListeners();
  } else {
    app.innerHTML = renderGameScreen();
    attachGameListeners();
    startTimer();
  }
}

// 事件
function attachStartListeners(): void {
  const btn = document.getElementById('start-btn');
  btn?.addEventListener('click', startGame);
}

function attachGameListeners(): void {
  const skipBtn = document.getElementById('skip-btn');
  const translateBtn = document.getElementById('translate-btn');

  skipBtn?.addEventListener('click', skipWord);

  translateBtn?.addEventListener('click', () => {
    state.showTranslation = !state.showTranslation;
    const translationBox = document.getElementById('translation-box');
    if (translationBox) {
      translationBox.className = state.showTranslation ? 'block mb-6' : 'hidden';
      translateBtn.textContent = state.showTranslation ? '📖 隐藏翻译' : '📖 显示翻译';
    }
  });
}

// 开始
function startGame(): void {
  state.shuffledWords = shuffleWords();
  state.currentIndex = 0;
  state.timeLeft = GAME_TIME;
  state.showTranslation = false;
  state.gameMode = 'playing';
  render();
}

// 计时器
function startTimer(): void {
  if (state.timer) clearInterval(state.timer);

  state.timer = window.setInterval(() => {
    state.timeLeft--;

    // 更新计时器显示
    const timerEl = document.querySelector('.text-3xl.font-bold');
    if (timerEl) {
      timerEl.textContent = `${state.timeLeft}s`;
      timerEl.className = `text-3xl font-bold ${state.timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}`;
    }

    // 进度条
    const progress = (state.currentIndex / state.shuffledWords.length) * 100;
    const progressBar = document.querySelector('.bg-white\\/20.h-2 > div');
    if (progressBar) {
      (progressBar as HTMLElement).style.width = `${progress}%`;
    }

    if (state.timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

// 跳过
function skipWord(): void {
  state.currentIndex++;
  state.showTranslation = false;
  if (state.currentIndex >= state.shuffledWords.length) {
    endGame();
  } else {
    // 重新渲染界面
    const app = document.getElementById('app');
    if (app) {
      app.innerHTML = renderGameScreen();
      attachGameListeners();
    }
  }
}

// 结束游戏
function endGame(): void {
  if (state.timer) clearInterval(state.timer);
  renderEndScreen();
}

// 结束界面
function renderEndScreen(): void {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 flex items-center justify-center p-4">
      <div class="max-w-3xl w-full">
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/25 text-center">
          <div class="text-8xl mb-6">🎉</div>
          <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">游戏结束！</h1>
          <p class="text-2xl text-emerald-200 mb-10">全部 ${state.shuffledWords.length} 个单词已完成</p>

          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4">📝 单词回顾</h2>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
              ${state.shuffledWords.map((item, i) => `
                <div class="bg-white/10 rounded-lg p-3 text-left">
                  <div class="text-white/50 text-sm">${i + 1}</div>
                  <div class="text-emerald-300 font-bold">${item.word}</div>
                  <div class="text-blue-300 text-sm">${item.translation}</div>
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

  const btn = document.getElementById('restart-btn');
  btn?.addEventListener('click', resetGame);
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
