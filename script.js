const texts = {
  easy: [
    "The quick brown fox jumps over the lazy dog.",
    "Practice makes perfect.",
    "Keep coding every day.",
    "Typing is fun and useful."
  ],
  medium: [
    "Learning to code improves problem-solving skills and creativity.",
    "Consistent effort leads to steady improvement over time.",
    "JavaScript is a powerful and popular programming language.",
    "Coding projects build your portfolio and boost confidence."
  ],
  hard: [
    "Debugging is an important skill for developers that requires patience and attention to detail.",
    "Asynchronous programming can be complex but offers powerful ways to handle tasks.",
    "Understanding algorithms and data structures is key to becoming a proficient coder.",
    "Advanced programming concepts deepen your ability to solve diverse problems efficiently."
  ]
};

let textToType = "";
let timeLeft = 60;
let timer = null;
let testStarted = false;

const textDisplay = document.getElementById('text-to-type');
const inputArea = document.getElementById('input-area');
const timeDisplay = document.getElementById('time');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const restartBtn = document.getElementById('restart');
const difficultySelect = document.getElementById('difficulty');

// Leaderboard elements
let leaderboard = JSON.parse(localStorage.getItem('typingLeaderboard')) || [];

// Function to get random text by difficulty
function getRandomText(difficulty) {
  const arr = texts[difficulty];
  const randomIndex = Math.floor(Math.random() * arr.length);
  return arr[randomIndex];
}

function setNewText() {
  const difficulty = difficultySelect.value;
  textToType = getRandomText(difficulty);
  textDisplay.textContent = textToType;
}

function startTimer() {
  if (!testStarted) {
    testStarted = true;
    timer = setInterval(() => {
      timeLeft--;
      timeDisplay.textContent = timeLeft;
      if (timeLeft === 0) {
        endTest();
      }
    }, 1000);
  }
}

function calculateResults() {
  const typedText = inputArea.value;
  const wordCount = typedText.trim() === "" ? 0 : typedText.trim().split(/\s+/).length;
  const timeTakenInMinutes = (60 - timeLeft) / 60 || 1;
  const wpm = Math.round(wordCount / timeTakenInMinutes);
  wpmDisplay.textContent = wpm;

  let correctChars = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === textToType[i]) correctChars++;
  }
  const accuracy = typedText.length === 0 ? 100 : Math.round((correctChars / textToType.length) * 100);
  accuracyDisplay.textContent = accuracy;

  return { wpm, accuracy, timeTaken: 60 - timeLeft };
}

function updateLeaderboard(score) {
  // Add current score with difficulty
  leaderboard.push({
    wpm: score.wpm,
    accuracy: score.accuracy,
    timeTaken: score.timeTaken,
    difficulty: difficultySelect.value,
    date: new Date().toLocaleString()
  });

  // Sort by wpm descending
  leaderboard.sort((a, b) => b.wpm - a.wpm);

  // Keep only top 5 entries
  if (leaderboard.length > 5) {
    leaderboard = leaderboard.slice(0, 5);
  }

  localStorage.setItem('typingLeaderboard', JSON.stringify(leaderboard));
  displayLeaderboard();
}

function displayLeaderboard() {
  let leaderboardEl = document.getElementById('leaderboard');
  if (!leaderboardEl) {
    leaderboardEl = document.createElement('div');
    leaderboardEl.id = 'leaderboard';
    leaderboardEl.style.marginTop = '20px';
    leaderboardEl.style.textAlign = 'left';
    document.querySelector('.container').appendChild(leaderboardEl);
  }

  if (leaderboard.length === 0) {
    leaderboardEl.innerHTML = '<h3>Leaderboard</h3><p>No entries yet.</p>';
    return;
  }

  let html = '<h3>Leaderboard (Top 5 WPM)</h3><table border="1" cellpadding="5" cellspacing="0" style="width:100%; border-collapse: collapse;">';
  html += '<tr><th>Rank</th><th>WPM</th><th>Accuracy</th><th>Time (s)</th><th>Difficulty</th><th>Date</th></tr>';

  leaderboard.forEach((item, index) => {
    html += `<tr>
      <td>${index + 1}</td>
      <td>${item.wpm}</td>
      <td>${item.accuracy}%</td>
      <td>${item.timeTaken}</td>
      <td>${item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1)}</td>
      <td>${item.date}</td>
    </tr>`;
  });

  html += '</table>';
  leaderboardEl.innerHTML = html;
}

function endTest() {
  clearInterval(timer);
  timer = null;
  testStarted = false;
  inputArea.disabled = true;
  const score = calculateResults();
  updateLeaderboard(score);
}

inputArea.addEventListener('input', () => {
  startTimer();

  const typed = inputArea.value;
  if (typed.length >= textToType.length && typed === textToType) {
    endTest();
  }
});

function resetTest() {
  clearInterval(timer);
  timer = null;
  testStarted = false;
  timeLeft = 60;
  timeDisplay.textContent = timeLeft;
  wpmDisplay.textContent = 0;
  accuracyDisplay.textContent = 100;
  inputArea.disabled = false;
  inputArea.value = '';
  setNewText();
  inputArea.focus();
}

// Event listeners
restartBtn.addEventListener('click', resetTest);
difficultySelect.addEventListener('change', resetTest);

// Initial setup
resetTest();
displayLeaderboard();
