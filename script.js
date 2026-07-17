let dictionary = [];
let currentIndex = 0;
let timerInterval;
let seconds = 0;
let spacebarHoldTimer = null;
let holdTimerFired = false;
let holdStartTime = 0;
let progressInterval = null;
let currentDefinition = '';

const dictionaryWord = document.getElementById('dictionaryWord');
const definition = document.getElementById('definition');
const spacebarButton = document.getElementById('spacebarButton');
const timerDisplay = document.getElementById('timer');
const letterDisplay = document.getElementById('letter');

async function loadDictionary() {
    try {
        const response = await fetch('https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt');
        const text = await response.text();
        dictionary = text.split('\n').filter(word => word.length > 0 && word.length <= 10).sort();
        currentIndex = 0;
        updateDisplay();
        startTimer();
    } catch (error) {
        console.error('Failed to load dictionary:', error);
        dictionaryWord.textContent = 'Error loading dictionary';
    }
}

async function fetchDefinition(word) {
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        const data = await response.json();
        if (data && data.length > 0 && data[0].meanings && data[0].meanings.length > 0) {
            return data[0].meanings[0].definitions[0].definition;
        }
        return 'No definition found';
    } catch (error) {
        return 'Error fetching definition';
    }
}

function updateDisplay() {
    if (dictionary.length === 0) return;
    const currentWord = dictionary[currentIndex];
    dictionaryWord.textContent = currentWord;
    letterDisplay.textContent = currentWord.charAt(0).toUpperCase();
    
    fetchDefinition(currentWord).then(def => {
        currentDefinition = def;
        definition.textContent = def;
    });
}

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        timerDisplay.textContent = formatTime(seconds);
    }, 1000);
}

function updateHoldProgress() {
    if (holdStartTime > 0) {
        const elapsed = Date.now() - holdStartTime;
        const progress = Math.min((elapsed / 500) * 360, 360);
        const holdProgress = document.getElementById('holdProgress');
        holdProgress.style.background = `conic-gradient(white ${progress}deg, transparent ${progress}deg)`;
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        console.log('Copied to clipboard');
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

function handleSpacebarDown() {
    spacebarButton.classList.add('pressed');
    holdTimerFired = false;
    
    spacebarHoldTimer = setTimeout(() => {
        holdTimerFired = true;
        const currentWord = dictionary[currentIndex];
        const textToCopy = `${currentWord}: ${currentDefinition}`;
        copyToClipboard(textToCopy);
        spacebarButton.classList.add('copied');
        spacebarButton.textContent = 'COPIED!';
        setTimeout(() => {
            spacebarButton.classList.remove('copied');
            spacebarButton.textContent = 'SPACEBAR';
        }, 1000);
    }, 500);

    holdStartTime = Date.now();
    progressInterval = setInterval(() => {
        updateHoldProgress();
        if (Date.now() - holdStartTime >= 500) {
            clearInterval(progressInterval);
        }
    }, 16);
}

function handleSpacebarUp() {
    spacebarButton.classList.remove('pressed');
    spacebarButton.classList.remove('copied');
    
    if (spacebarHoldTimer) {
        clearTimeout(spacebarHoldTimer);
        spacebarHoldTimer = null;
    }
    
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
    
    if (!holdTimerFired && currentIndex < dictionary.length - 1) {
        currentIndex++;
        updateDisplay();
    }
    
    holdTimerFired = false;
    holdStartTime = 0;
    const holdProgress = document.getElementById('holdProgress');
    holdProgress.style.background = `conic-gradient(white 0deg, transparent 0deg)`;
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleSpacebarDown();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleSpacebarUp();
    }
});

spacebarButton.addEventListener('mousedown', handleSpacebarDown);
spacebarButton.addEventListener('mouseup', handleSpacebarUp);
spacebarButton.addEventListener('mouseleave', handleSpacebarUp);

loadDictionary();