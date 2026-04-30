// 英语单词列表
const WORDS = [
  'range', 'typical', 'fade', 'commercial', 'belief', 'ceremony',
  'origin', 'figure', 'occasion', 'atmosphere', 'lunar', 'eve',
  'envelopre', 'merry', 'respect', 'clap', 'crief', 'absolutely', 'represent'
];

// 游戏配置
const TIME_PER_WORD = 60; // 每题60秒
const SCORE_CORRECT = 100;
const SCORE_TIME_BONUS = 5;

// 游戏状态
interface GameState {
  currentIndex: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  timeLeft: number;
  timer: number | null;
  gameMode: 'start' | 'describer' | 'guesser' | 'result';
  shuffledWord: string;
  showWord: boolean;
}

let state: GameState = {
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  wrongCount: 0,
  timeLeft: TIME_PER_WORD,
  timer: null,
  gameMode: 'start',
  shuffledWord: '',
  showWord: false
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
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/25">
          <div class="text-center mb-10">
            <h1 class="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              双人英语猜词
            </h1>
            <p class="text-2xl text-purple-100">一人描述，一人猜词</p>
          </div>

          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <span>👥</span> 游戏规则
            </h2>
            <ul class="space-y-4 text-purple-100 text-lg">
              <li class="flex items-start gap-3">
                <span class="text-2xl">1️⃣</span>
                <div>
                  <strong class="text-yellow-300">描述者</strong>：看到单词后，用语言描述（不能说出单词本身）
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">2️⃣</span>
                <div>
                  <strong class="text-green-300">猜词者</strong>：根据描述输入正确答案
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">3️⃣</span>
                <div>每题限时 ${TIME_PER_WORD} 秒，答对得分，时间越短奖励越高</div>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">4️⃣</span>
                <div>共 ${WORDS.length} 个单词，两人通力合作！</div>
              </li>
            </ul>
          </div>

          <div class="bg-blue-500/20 rounded-xl p-4 mb-8 text-center">
            <p class="text-blue-200 text-lg">
              💡 提示：描述者可以用同义词、反义词、例句等方式暗示
            </p>
          </div>

          <button
            id="start-btn"
            class="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-2xl font-bold py-5 px-8 rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all duration-200"
          >
            开始游戏
          </button>
        </div>
      </div>
    </div>
  `;
}

// 描述者界面
function renderDescriberScreen(): string {
  const currentWord = WORDS[state.currentIndex];
  const progress = ((state.currentIndex) / WORDS.length) * 100;

  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-700 flex items-center justify-center p-4">
      <div class="max-w-4xl w-full">
        <!-- 顶部信息 -->
        <div class="bg-white/15 backdrop-blur-lg rounded-2xl p-4 mb-6 border border-white/20">
          <div class="flex justify-between items-center text-white">
            <div class="flex items-center gap-2">
              <span class="text-2xl">👀</span>
              <span class="text-xl font-bold">描述者区域</span>
            </div>
            <div>
              <span class="text-sm opacity-80">题目</span>
              <span class="text-xl font-bold ml-2">${state.currentIndex + 1} / ${WORDS.length}</span>
            </div>
            <div>
              <span class="text-sm opacity-80">得分</span>
              <span class="text-xl font-bold ml-2 text-yellow-300">${state.score}</span>
            </div>
            <div id="timer" class="${state.timeLeft <= 15 ? 'text-red-400' : 'text-green-400'}">
              <span class="text-sm opacity-80">剩余</span>
              <span class="text-xl font-bold ml-2">${state.timeLeft}s</span>
            </div>
          </div>
          <div class="w-full bg-white/20 rounded-full h-2 mt-3">
            <div class="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all" style="width: ${progress}%"></div>
          </div>
        </div>

        <!-- 单词卡片 -->
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/20 text-center">
          <p class="text-purple-200 text-xl mb-4">请描述这个单词（不能说出单词本身！）</p>

          <div class="mb-8">
            <div class="inline-block bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-5xl md:text-6xl font-bold px-8 py-4 rounded-2xl shadow-xl mb-6">
              ${currentWord}
            </div>
            <div class="text-purple-200">
              字母数量: <span class="text-yellow-300 font-bold text-xl">${currentWord.length}</span> 个字母
            </div>
          </div>

          <div class="bg-white/10 rounded-xl p-4 mb-6">
            <p class="text-purple-200 mb-2">打乱的字母（辅助描述）：</p>
            <div class="flex justify-center gap-2 flex-wrap">
              ${state.shuffledWord.split('').map(letter => `
                <span class="bg-white/20 text-white text-2xl px-3 py-1 rounded-lg font-mono">${letter.toUpperCase()}</span>
              `).join('')}
            </div>
          </div>

          <div class="bg-blue-500/30 rounded-xl p-4 mb-6">
            <p class="text-blue-200 text-lg">
              💡 用同义词、反义词、例句等方式描述，让队友猜出来！
            </p>
          </div>

          <button
            id="next-btn"
            class="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xl font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all"
          >
            传给猜词者 →
          </button>
        </div>

        <div class="text-center mt-6 text-purple-200 text-sm">
          👆 描述者看完单词后，点击按钮让猜词者作答
        </div>
      </div>
    </div>
  `;
}

// 猜词者界面
function renderGuesserScreen(): string {
  const progress = ((state.currentIndex) / WORDS.length) * 100;

  return `
    <div class="min-h-screen bg-gradient-to-br from-teal-600 via-emerald-600 to-green-700 flex items-center justify-center p-4">
      <div class="max-w-4xl w-full">
        <!-- 顶部信息 -->
        <div class="bg-white/15 backdrop-blur-lg rounded-2xl p-4 mb-6 border border-white/20">
          <div class="flex justify-between items-center text-white">
            <div class="flex items-center gap-2">
              <span class="text-2xl">🤔</span>
              <span class="text-xl font-bold">猜词者区域</span>
            </div>
            <div>
              <span class="text-sm opacity-80">题目</span>
              <span class="text-xl font-bold ml-2">${state.currentIndex + 1} / ${WORDS.length}</span>
            </div>
            <div>
              <span class="text-sm opacity-80">得分</span>
              <span class="text-xl font-bold ml-2 text-yellow-300">${state.score}</span>
            </div>
            <div id="timer" class="${state.timeLeft <= 15 ? 'text-red-400' : 'text-green-400'}">
              <span class="text-sm opacity-80">剩余</span>
              <span class="text-xl font-bold ml-2">${state.timeLeft}s</span>
            </div>
          </div>
          <div class="w-full bg-white/20 rounded-full h-2 mt-3">
            <div class="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all" style="width: ${progress}%"></div>
          </div>
        </div>

        <!-- 猜词卡片 -->
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/20 text-center">
          <div class="mb-8">
            <div class="text-4xl mb-4">🎯</div>
            <p class="text-emerald-100 text-2xl mb-6">
              根据队友的描述，猜出正确的单词！
            </p>
          </div>

          <!-- 输入区域 -->
          <div class="mb-6">
            <input
              type="text"
              id="guess-input"
              class="w-full px-6 py-4 text-3xl text-center bg-white/90 rounded-xl focus:outline-none focus:ring-4 focus:ring-yellow-400 uppercase font-bold"
              placeholder="输入答案..."
              autocomplete="off"
              autofocus
            />
          </div>

          <button
            id="submit-btn"
            class="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-2xl font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all mb-4"
          >
            提交答案
          </button>

          <div id="feedback" class="hidden text-xl font-bold"></div>

          <div class="mt-6 bg-blue-500/20 rounded-xl p-4">
            <p class="text-blue-200">
              💡 注意：只有描述者能看到单词和提示，好好听描述哦！
            </p>
          </div>
        </div>

        <div class="text-center mt-6 text-emerald-200 text-sm">
          ⏱️ 加油！时间在流逝！
        </div>
      </div>
    </div>
  `;
}

// 结果界面
function renderResultScreen(): string {
  const totalWords = WORDS.length;
  const accuracy = Math.round((state.correctCount / totalWords) * 100);

  let emoji = '';
  let message = '';
  if (accuracy >= 80) {
    emoji = '🏆';
    message = '太厉害了！默契满分！';
  } else if (accuracy >= 60) {
    emoji = '🌟';
    message = '表现不错！继续加油！';
  } else if (accuracy >= 40) {
    emoji = '💪';
    message = '还不错，再接再厉！';
  } else {
    emoji = '📚';
    message = '多练练，下次会更好！';
  }

  return `
    <div class="min-h-screen bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
      <div class="max-w-3xl w-full">
        <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-10 border border-white/25">
          <div class="text-center mb-10">
            <div class="text-8xl mb-4">${emoji}</div>
            <h1 class="text-4xl md:text-5xl font-bold text-white mb-2">游戏结束！</h1>
            <p class="text-2xl text-cyan-200">${message}</p>
          </div>

          <div class="grid grid-cols-2 gap-6 mb-8">
            <div class="bg-white/10 rounded-2xl p-6 text-center">
              <div class="text-5xl font-bold text-yellow-300 mb-2">${state.score}</div>
              <div class="text-white/80">总得分</div>
            </div>
            <div class="bg-white/10 rounded-2xl p-6 text-center">
              <div class="text-5xl font-bold text-green-400 mb-2">${state.correctCount}</div>
              <div class="text-white/80">答对</div>
            </div>
            <div class="bg-white/10 rounded-2xl p-6 text-center">
              <div class="text-5xl font-bold text-red-400 mb-2">${state.wrongCount}</div>
              <div class="text-white/80">答错/超时</div>
            </div>
            <div class="bg-white/10 rounded-2xl p-6 text-center">
              <div class="text-5xl font-bold text-blue-300 mb-2">${accuracy}%</div>
              <div class="text-white/80">正确率</div>
            </div>
          </div>

          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4">📝 答案回顾</h2>
            <div class="grid grid-cols-3 md:grid-cols-4 gap-3">
              ${WORDS.map((word, i) => `
                <div class="bg-white/10 rounded-lg p-3 text-center">
                  <div class="text-white/60 text-sm">${i + 1}</div>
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

// 渲染
function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  switch (state.gameMode) {
    case 'start':
      app.innerHTML = renderStartScreen();
      attachStartListeners();
      break;
    case 'describer':
      app.innerHTML = renderDescriberScreen();
      attachDescriberListeners();
      break;
    case 'guesser':
      app.innerHTML = renderGuesserScreen();
      attachGuesserListeners();
      break;
    case 'result':
      app.innerHTML = renderResultScreen();
      attachResultListeners();
      break;
  }
}

// 事件绑定
function attachStartListeners(): void {
  const btn = document.getElementById('start-btn');
  btn?.addEventListener('click', startGame);
}

function attachDescriberListeners(): void {
  const btn = document.getElementById('next-btn');
  btn?.addEventListener('click', () => {
    state.gameMode = 'guesser';
    render();
  });
}

function attachGuesserListeners(): void {
  const input = document.getElementById('guess-input') as HTMLInputElement;
  const submitBtn = document.getElementById('submit-btn');

  input?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkAnswer();
  });
  submitBtn?.addEventListener('click', checkAnswer);
}

function attachResultListeners(): void {
  const btn = document.getElementById('restart-btn');
  btn?.addEventListener('click', resetGame);
}

// 开始游戏
function startGame(): void {
  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.wrongCount = 0;
  state.gameMode = 'describer';
  loadWord();
}

// 加载单词
function loadWord(): void {
  const word = WORDS[state.currentIndex];
  state.shuffledWord = shuffleWord(word);
  state.timeLeft = TIME_PER_WORD;
  state.showWord = false;
  render();
  startTimer();
}

// 计时器
function startTimer(): void {
  if (state.timer) clearInterval(state.timer);

  state.timer = window.setInterval(() => {
    state.timeLeft--;
    updateTimerDisplay();

    if (state.timeLeft <= 0) {
      handleTimeout();
    }
  }, 1000);
}

// 更新计时器显示
function updateTimerDisplay(): void {
  const timerEl = document.getElementById('timer');
  if (timerEl) {
    timerEl.innerHTML = `
      <span class="text-sm opacity-80">剩余</span>
      <span class="text-xl font-bold ml-2 ${state.timeLeft <= 15 ? 'text-red-400' : 'text-green-400'}">${state.timeLeft}s</span>
    `;
  }
}

// 超时处理
function handleTimeout(): void {
  clearTimer();
  state.wrongCount++;
  showFeedback('超时了！正确答案是：' + WORDS[state.currentIndex], 'error');

  setTimeout(() => {
    nextWord();
  }, 2500);
}

// 检查答案
function checkAnswer(): void {
  const input = document.getElementById('guess-input') as HTMLInputElement;
  const feedback = document.getElementById('feedback');
  if (!input || !feedback) return;

  const answer = input.value.trim().toLowerCase();
  const correct = WORDS[state.currentIndex];

  if (answer === correct) {
    clearTimer();
    const bonus = state.timeLeft * SCORE_TIME_BONUS;
    const points = SCORE_CORRECT + bonus;
    state.score += points;
    state.correctCount++;
    showFeedback(`正确！+${points}分 (含时间奖励 +${bonus})`, 'success');

    setTimeout(() => {
      nextWord();
    }, 2000);
  } else {
    feedback.textContent = '不对哦，再想想！';
    feedback.className = 'text-xl font-bold text-red-400';
    feedback.classList.remove('hidden');
    input.value = '';
    input.focus();
  }
}

// 显示反馈
function showFeedback(message: string, type: 'success' | 'error'): void {
  const feedback = document.getElementById('feedback');
  if (feedback) {
    feedback.textContent = message;
    feedback.className = `text-xl font-bold ${type === 'success' ? 'text-green-400' : 'text-red-400'}`;
    feedback.classList.remove('hidden');
  }
}

// 下一题
function nextWord(): void {
  state.currentIndex++;
  if (state.currentIndex >= WORDS.length) {
    state.gameMode = 'result';
    clearTimer();
  } else {
    state.gameMode = 'describer';
    loadWord();
  }
  render();
}

// 重置
function resetGame(): void {
  state.gameMode = 'start';
  render();
}

// 清理计时器
function clearTimer(): void {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  render();
});
