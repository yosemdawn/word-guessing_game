// 英语单词列表
const WORDS = [
  'range', 'typical', 'fade', 'commercial', 'belief', 'ceremony',
  'origin', 'figure', 'occasion', 'atmosphere', 'lunar', 'eve',
  'envelopre', 'merry', 'respect', 'clap', 'crief', 'absolutely', 'represent'
];

// 游戏配置
const TIME_PER_WORD = 30; // 每题30秒
const SCORE_CORRECT = 100; // 正确得分
const SCORE_TIME_BONUS = 10; // 时间奖励每秒10分

// 游戏状态
interface GameState {
  currentIndex: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  timeLeft: number;
  isPlaying: boolean;
  shuffledWord: string;
  timer: number | null;
  gameMode: 'start' | 'playing' | 'result';
}

let state: GameState = {
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  wrongCount: 0,
  timeLeft: TIME_PER_WORD,
  isPlaying: false,
  shuffledWord: '',
  timer: null,
  gameMode: 'start'
};

// 打乱字母函数
function shuffleWord(word: string): string {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  // 确保打乱后的单词和原单词不同
  const shuffled = letters.join('');
  return shuffled === word ? shuffleWord(word) : shuffled;
}

// 渲染开始界面
function renderStartScreen(): string {
  return `
    <div class="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
      <div class="max-w-2xl w-full">
        <div class="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
          <!-- 标题 -->
          <div class="text-center mb-8">
            <h1 class="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              英语猜词大赛
            </h1>
            <p class="text-xl text-blue-100">
              测试你的英语词汇量
            </p>
          </div>

          <!-- 游戏说明 -->
          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span class="text-3xl">📖</span> 游戏规则
            </h2>
            <ul class="space-y-3 text-blue-100">
              <li class="flex items-start gap-3">
                <span class="text-2xl">1️⃣</span>
                <span>系统会显示一个打乱字母顺序的单词</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">2️⃣</span>
                <span>根据提示猜出正确的英语单词</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">3️⃣</span>
                <span>每题限时 ${TIME_PER_WORD} 秒，越快答对分数越高</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="text-2xl">4️⃣</span>
                <span>共有 ${WORDS.length} 个单词等你挑战</span>
              </li>
            </ul>
          </div>

          <!-- 开始按钮 -->
          <button
            id="start-btn"
            class="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-2xl font-bold py-4 px-8 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            开始挑战
          </button>

          <!-- 单词数量 -->
          <div class="mt-6 text-center text-blue-200">
            <p>准备好测试你的词汇量了吗？</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 渲染游戏界面
function renderGameScreen(): string {
  const currentWord = WORDS[state.currentIndex];
  const progress = ((state.currentIndex) / WORDS.length) * 100;

  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-800 to-pink-800 flex items-center justify-center p-4">
      <div class="max-w-4xl w-full">
        <!-- 顶部状态栏 -->
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-4 mb-6 border border-white/20">
          <div class="flex justify-between items-center mb-3">
            <div class="text-white">
              <span class="text-sm opacity-80">题目</span>
              <span class="text-2xl font-bold ml-2">${state.currentIndex + 1} / ${WORDS.length}</span>
            </div>
            <div class="text-white">
              <span class="text-sm opacity-80">得分</span>
              <span class="text-2xl font-bold ml-2 text-yellow-300">${state.score}</span>
            </div>
            <div class="text-white">
              <span class="text-sm opacity-80">剩余时间</span>
              <span id="timer" class="text-2xl font-bold ml-2 ${state.timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}">
                ${state.timeLeft}s
              </span>
            </div>
          </div>
          <!-- 进度条 -->
          <div class="w-full bg-white/20 rounded-full h-2">
            <div
              class="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-300"
              style="width: ${progress}%"
            ></div>
          </div>
        </div>

        <!-- 游戏卡片 -->
        <div class="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
          <!-- 提示 -->
          <div class="text-center mb-6">
            <p class="text-blue-200 text-lg">请猜出这个打乱的单词：</p>
          </div>

          <!-- 打乱的字母 -->
          <div class="flex justify-center gap-3 mb-8 flex-wrap" id="shuffled-letters">
            ${state.shuffledWord.split('').map((letter, index) => `
              <div
                class="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-3xl md:text-4xl font-bold text-white shadow-lg transform hover:scale-110 transition-transform"
                style="animation: bounceIn 0.5s ease-out ${index * 0.1}s both"
              >
                ${letter.toUpperCase()}
              </div>
            `).join('')}
          </div>

          <!-- 提示框 -->
          <div class="bg-white/10 rounded-xl p-4 mb-6 text-center">
            <p class="text-blue-200 text-sm">
              提示：单词由 <span class="text-yellow-300 font-bold text-lg">${currentWord.length}</span> 个字母组成
            </p>
          </div>

          <!-- 输入框 -->
          <div class="mb-6">
            <input
              type="text"
              id="guess-input"
              class="w-full px-6 py-4 text-2xl text-center bg-white/90 rounded-xl focus:outline-none focus:ring-4 focus:ring-yellow-400 uppercase"
              placeholder="输入你的答案..."
              autocomplete="off"
              autofocus
            />
          </div>

          <!-- 提交按钮 -->
          <button
            id="submit-btn"
            class="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-xl font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            确认答案
          </button>

          <!-- 提示信息 -->
          <div id="feedback" class="mt-4 text-center text-lg font-semibold hidden"></div>
        </div>

        <!-- 底部信息 -->
        <div class="mt-6 flex justify-center gap-4 text-white/80">
          <div class="flex items-center gap-2">
            <span class="text-green-400 text-xl">✓</span>
            <span>正确: ${state.correctCount}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-red-400 text-xl">✗</span>
            <span>错误: ${state.wrongCount}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 渲染结果界面
function renderResultScreen(): string {
  const totalWords = WORDS.length;
  const accuracy = Math.round((state.correctCount / totalWords) * 100);

  // 根据得分给出评价
  let evaluation = '';
  let emoji = '';
  if (state.score >= 1800) {
    evaluation = '太厉害了！你是词汇大师！';
    emoji = '🏆';
  } else if (state.score >= 1500) {
    evaluation = '表现优秀！继续保持！';
    emoji = '🌟';
  } else if (state.score >= 1000) {
    evaluation = '不错的成绩，继续加油！';
    emoji = '💪';
  } else {
    evaluation = '还需要多加练习哦！';
    emoji = '📚';
  }

  return `
    <div class="min-h-screen bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 flex items-center justify-center p-4">
      <div class="max-w-2xl w-full">
        <div class="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
          <!-- 标题 -->
          <div class="text-center mb-8">
            <div class="text-8xl mb-4">${emoji}</div>
            <h1 class="text-4xl md:text-5xl font-bold text-white mb-2">
              游戏结束
            </h1>
            <p class="text-2xl text-emerald-200">
              ${evaluation}
            </p>
          </div>

          <!-- 统计数据 -->
          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <div class="grid grid-cols-2 gap-6">
              <div class="text-center">
                <div class="text-5xl font-bold text-yellow-300 mb-2">
                  ${state.score}
                </div>
                <div class="text-emerald-200">总得分</div>
              </div>
              <div class="text-center">
                <div class="text-5xl font-bold text-blue-300 mb-2">
                  ${accuracy}%
                </div>
                <div class="text-emerald-200">正确率</div>
              </div>
              <div class="text-center">
                <div class="text-5xl font-bold text-green-400 mb-2">
                  ${state.correctCount}
                </div>
                <div class="text-emerald-200">答对</div>
              </div>
              <div class="text-center">
                <div class="text-5xl font-bold text-red-400 mb-2">
                  ${state.wrongCount}
                </div>
                <div class="text-emerald-200">答错</div>
              </div>
            </div>
          </div>

          <!-- 正确答案列表 -->
          <div class="bg-white/10 rounded-2xl p-6 mb-8">
            <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span>📝</span> 答案回顾
            </h2>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
              ${WORDS.map((word, index) => `
                <div class="bg-white/10 rounded-lg p-3 text-center">
                  <div class="text-emerald-300 font-bold">${index + 1}. ${word}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 重新开始按钮 -->
          <button
            id="restart-btn"
            class="w-full bg-gradient-to-r from-blue-400 to-indigo-500 hover:from-blue-500 hover:to-indigo-600 text-white text-2xl font-bold py-4 px-8 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            再来一局
          </button>
        </div>
      </div>
    </div>
  `;
}

// 渲染应用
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
      attachGameListeners();
      break;
    case 'result':
      app.innerHTML = renderResultScreen();
      attachResultListeners();
      break;
  }
}

// 附加开始界面事件监听
function attachStartListeners(): void {
  const startBtn = document.getElementById('start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', startGame);
  }
}

// 附加游戏界面事件监听
function attachGameListeners(): void {
  const input = document.getElementById('guess-input') as HTMLInputElement;
  const submitBtn = document.getElementById('submit-btn');

  if (input) {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        checkAnswer();
      }
    });
    input.focus();
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', checkAnswer);
  }
}

// 附加结果界面事件监听
function attachResultListeners(): void {
  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', resetGame);
  }
}

// 开始游戏
function startGame(): void {
  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.wrongCount = 0;
  state.gameMode = 'playing';
  loadWord();
}

// 加载单词
function loadWord(): void {
  const currentWord = WORDS[state.currentIndex];
  state.shuffledWord = shuffleWord(currentWord);
  state.timeLeft = TIME_PER_WORD;
  state.isPlaying = true;

  render();
  startTimer();
}

// 开始计时器
function startTimer(): void {
  if (state.timer) {
    clearInterval(state.timer);
  }

  state.timer = window.setInterval(() => {
    state.timeLeft--;

    const timerElement = document.getElementById('timer');
    if (timerElement) {
      timerElement.textContent = `${state.timeLeft}s`;
      if (state.timeLeft <= 10) {
        timerElement.classList.add('text-red-400', 'animate-pulse');
        timerElement.classList.remove('text-green-400');
      }
    }

    if (state.timeLeft <= 0) {
      handleTimeout();
    }
  }, 1000);
}

// 处理超时
function handleTimeout(): void {
  if (state.timer) {
    clearInterval(state.timer);
  }
  state.wrongCount++;

  showFeedback('时间到！正确答案是：' + WORDS[state.currentIndex], 'error');

  setTimeout(() => {
    nextWord();
  }, 2000);
}

// 检查答案
function checkAnswer(): void {
  const input = document.getElementById('guess-input') as HTMLInputElement;
  const feedback = document.getElementById('feedback');
  if (!input || !feedback) return;

  const userAnswer = input.value.trim().toLowerCase();
  const correctAnswer = WORDS[state.currentIndex];

  if (userAnswer === correctAnswer) {
    // 正确
    if (state.timer) {
      clearInterval(state.timer);
    }

    const timeBonus = state.timeLeft * SCORE_TIME_BONUS;
    const points = SCORE_CORRECT + timeBonus;
    state.score += points;
    state.correctCount++;

    showFeedback(`正确！+${points}分 (含时间奖励: +${timeBonus}分)`, 'success');

    setTimeout(() => {
      nextWord();
    }, 1500);
  } else {
    // 错误
    feedback.textContent = '答案不正确，再试试！';
    feedback.className = 'mt-4 text-center text-lg font-semibold text-red-400';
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
    feedback.className = `mt-4 text-center text-lg font-semibold ${type === 'success' ? 'text-green-400' : 'text-red-400'}`;
    feedback.classList.remove('hidden');
  }
}

// 下一题
function nextWord(): void {
  state.currentIndex++;

  if (state.currentIndex >= WORDS.length) {
    state.gameMode = 'result';
    if (state.timer) {
      clearInterval(state.timer);
    }
  } else {
    loadWord();
  }

  render();
}

// 重置游戏
function resetGame(): void {
  state.gameMode = 'start';
  render();
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
  @keyframes bounceIn {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    50% {
      opacity: 1;
      transform: scale(1.05);
    }
    70% {
      transform: scale(0.9);
    }
    100% {
      transform: scale(1);
    }
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .animate-pulse {
    animation: pulse 1s ease-in-out infinite;
  }
`;
document.head.appendChild(style);

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  render();
});
