const wordDatabase = {
    easy: ["cat", "dog", "blue", "tree", "fish", "star"],
    medium: ["apple", "banana", "planet", "guitar", "jungle", "shadow"],
    hard: ["computer", "elephant", "pyramid", "creative", "dinosaur"],
    advance: ["artificial intelligence", "software developer", "web application"]
};

// Timer durations for each level (in seconds)
const levelTimers = {
    easy: 30,
    medium: 25,
    hard: 20,
    advance: 15
};

let currentOriginalWord = "";
let currentScrambledWord = "";
let score = 0;
let highScore = 0;
let timerInterval = null;
let timeLeft = 0;
let currentLevel = "easy";
let gameActive = false;
let nextRoundTimeout = null;
let usedWords = [];

// DOM Element Selectors
const setupSection = document.getElementById("setup-section");
const playSection = document.getElementById("play-section");
const levelSelect = document.getElementById("level-select");
const currentScoreElement = document.getElementById("current-score");
const highScoreElement = document.getElementById("high-score");
const timerElement = document.getElementById("timer");
const scrambledWordElement = document.getElementById("scrambled-word");
const userInput = document.getElementById("user-input");
const messageElement = document.getElementById("message");

// Event Listeners
document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("submit-btn").addEventListener("click", checkGuess);
document.getElementById("quit-btn").addEventListener("click", endGame);
userInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        checkGuess();
    }
});

// Load high score from local storage on page load
window.onload = function() {
    if (localStorage.getItem("scrambleHighScore")) {
        highScore = parseInt(localStorage.getItem("scrambleHighScore"));
        highScoreElement.innerText = highScore;
    }
};

// Function to shuffle letters of a word
function scrambleWord(word) {
    let letters = word.split("");
    for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    let scrambled = letters.join("");
    if (scrambled === word && word.length > 1) {
        return scrambleWord(word); // Reshuffle if identical
    }
    return scrambled;
}

// Initialize and start the game
function startGame() {
    currentLevel = levelSelect.value;
    score = 0;
    currentScoreElement.innerText = score;
    gameActive = true;
    usedWords = []; // Reset used words for new game
    
    // Switch screen views
    setupSection.classList.add("hidden");
    playSection.classList.remove("hidden");
    
    nextRound();
}

// Setup the next word in the active game session
function nextRound() {
    if (!gameActive) return; // Don't proceed if game is stopped
    
    clearInterval(timerInterval); // Reset existing timer
    
    const words = wordDatabase[currentLevel];
    
    // Check if all words have been used
    if (usedWords.length >= words.length) {
        // Game finished - all words used
        clearInterval(timerInterval);
        userInput.disabled = true;
        messageElement.className = "message success";
        messageElement.innerText = `🏆 All words completed! Final Score: ${score}`;
        gameActive = false;
        return;
    }
    
    // Get available words (not yet used)
    const availableWords = words.filter(word => !usedWords.includes(word));
    
    // Select random word from available words
    currentOriginalWord = availableWords[Math.floor(Math.random() * availableWords.length)];
    usedWords.push(currentOriginalWord); // Mark as used
    currentScrambledWord = scrambleWord(currentOriginalWord);

    // Reset UI components
    scrambledWordElement.innerText = currentScrambledWord;
    userInput.value = "";
    userInput.disabled = false;
    messageElement.innerText = "";
    
    // Start Countdown Clock
    timeLeft = levelTimers[currentLevel];
    timerElement.innerText = `Time Left: ${timeLeft}s`;
    
    timerInterval = setInterval(updateTimer, 1000);
    userInput.focus();
}

// Clock decrement sequence
function updateTimer() {
    timeLeft--;
    timerElement.innerText = `Time Left: ${timeLeft}s`;

    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        userInput.disabled = true;
        
        messageElement.className = "message error";
        messageElement.innerText = `⏳ Time's Up! The word was: ${currentOriginalWord}`;
        
        // Proceed to next word after a short delay
        if (gameActive) {
            nextRoundTimeout = setTimeout(nextRound, 2500);
        }
    }
}

// Validate the user's answer
function checkGuess() {
    if (timeLeft <= 0 || !gameActive) return; // Prevent input if time expired or game stopped

    const userGuess = userInput.value.trim().toLowerCase();

    if (userGuess === currentOriginalWord.toLowerCase()) {
        clearInterval(timerInterval);
        score += 10; // Award points
        currentScoreElement.innerText = score;
        
        // Track & save high scores locally
        if (score > highScore) {
            highScore = score;
            highScoreElement.innerText = highScore;
            localStorage.setItem("scrambleHighScore", highScore);
        }

        messageElement.className = "message success";
        messageElement.innerText = "🎉 Correct! +10 Points.";
        if (gameActive) {
            nextRoundTimeout = setTimeout(nextRound, 1500);
        }
    } else {
        messageElement.className = "message error";
        messageElement.innerText = "❌ Incorrect. Try again!";
    }
}

// Clean up intervals and return to the main menu
function endGame() {
    gameActive = false; // Stop game immediately
    clearInterval(timerInterval); // Clear timer
    clearTimeout(nextRoundTimeout); // Clear any pending timeouts
    usedWords = []; // Reset used words
    
    // Reset UI
    userInput.disabled = false;
    userInput.value = "";
    messageElement.innerText = "";
    
    // Switch back to setup screen
    setupSection.classList.remove("hidden");
    playSection.classList.add("hidden");
}