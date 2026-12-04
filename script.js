const screens = {
  start: document.getElementById("start-screen"),
  gender: document.getElementById("gender-screen"),
  dialogue: document.getElementById("dialogue-screen"),
  ending: document.getElementById("ending-screen")
};

const startButton = document.getElementById("start-button");
const continueButton = document.getElementById("continue-button");
const clearSaveButton = document.getElementById("clear-save-button");
const skipOpeningButton = document.getElementById("skip-opening-button");
const restartButton = document.getElementById("restart-button");
const muteButton = document.getElementById("mute-button");
const genderButtons = document.querySelectorAll("[data-gender]");
const sceneArea = document.getElementById("scene-area");
const backgroundPlaceholder = document.querySelector(".background-placeholder");
const roundLabel = document.getElementById("round-label");
const playerLabel = document.getElementById("player-label");
const scoreLabel = document.getElementById("score-label");
const affectionFill = document.getElementById("affection-fill");
const gameTitle = document.querySelector("h1");
const speakerName = document.getElementById("speaker-name");
const playerPortrait = document.getElementById("player-portrait");
const playerNameCard = document.getElementById("player-name-card");
const loveInterestPortrait = document.getElementById("love-interest-portrait");
const playerSlot = document.querySelector(".player-slot");
const loveInterestSlot = document.querySelector(".love-interest-slot");
const dialogueText = document.getElementById("dialogue-text");
const dialogueBox = document.querySelector(".dialogue-box");
const continueHint = document.getElementById("continue-hint");
const optionList = document.getElementById("option-list");
const endingTitle = document.getElementById("ending-title");
const endingImage = document.getElementById("ending-image");
const endingText = document.getElementById("ending-text");
const finalScore = document.getElementById("final-score");
const bgmAudio = document.getElementById("bgm-audio");
const rainAudio = document.getElementById("rain-audio");

const SAVE_KEY = "datingSimPrototypeSave";
const maxAffection = Math.max(...gameData.endings.map((ending) => ending.maxAffection));
const TYPE_SPEED = 18;

let playerGender = "";
let currentAct = 0;
let currentRound = 0;
let affection = 0;
let choiceHistory = [];
let currentScreen = "start";
let typingTimer = null;
let openingTimer = null;
let activeOptions = [];
let waitingForContinue = false;
let pendingOpeningText = null;
let continueAction = null;
let typingText = "";
let typingCompleteAction = null;
let isMuted = false;

function hasSavedGame() {
  return localStorage.getItem(SAVE_KEY) !== null;
}

function updateSaveButtons() {
  const hasSave = hasSavedGame();
  continueButton.classList.toggle("hidden", !hasSave);
  clearSaveButton.classList.toggle("hidden", !hasSave);
}

function setupGameDataText() {
  document.title = gameData.title;
  gameTitle.textContent = gameData.title;
  speakerName.textContent = gameData.loveInterest.name;
  loveInterestPortrait.alt = `${gameData.loveInterest.name}立繪`;

  genderButtons.forEach((button) => {
    const genderOption = gameData.genderOptions.find((option) => option.value === button.dataset.gender);

    if (genderOption) {
      const portrait = button.querySelector(".gender-portrait");
      const name = button.querySelector(".gender-choice-name");

      if (portrait) {
        portrait.src = genderOption.portrait;
        portrait.alt = `${genderOption.name}立繪`;
      }

      if (name) {
        name.textContent = `${genderOption.label}：${genderOption.name}`;
      }
    }
  });
}

function saveGame() {
  const saveData = {
    playerGender,
    currentAct,
    currentRound,
    affection,
    choiceHistory,
    currentScreen
  };

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    updateSaveButtons();
  } catch (error) {
    console.warn("無法儲存遊戲進度。", error);
  }
}

function getCurrentAct() {
  return gameData.acts[currentAct];
}

function getCurrentDialogues() {
  const act = getCurrentAct();
  return act.routes[playerGender] || [];
}

function getPlayerPortrait(genderOption, expression) {
  if (!genderOption) {
    return "";
  }

  if (genderOption.portraits && genderOption.portraits[expression]) {
    return genderOption.portraits[expression];
  }

  return genderOption.portrait;
}

function updateCharacterPortraits(dialogue, displayMode = "dialogue") {
  const genderOption = gameData.genderOptions.find((option) => option.value === playerGender);
  const expression = dialogue.expression || gameData.loveInterest.defaultPortrait;
  const playerExpression = dialogue.playerExpression || "normal";
  const loveInterestImage = gameData.loveInterest.portraits[expression] || gameData.loveInterest.portraits[gameData.loveInterest.defaultPortrait];

  if (genderOption) {
    playerPortrait.src = getPlayerPortrait(genderOption, playerExpression);
    playerPortrait.alt = `${genderOption.label}立繪`;
    playerNameCard.textContent = genderOption.name;
  }

  loveInterestPortrait.src = loveInterestImage;
  playerSlot.classList.toggle("is-hidden", displayMode !== "player-response");
  loveInterestSlot.classList.toggle("is-hidden", displayMode === "player-response");
}

function hidePlayerPortraitImmediately() {
  playerSlot.style.transition = "none";
  playerSlot.classList.add("is-hidden");
  playerSlot.offsetHeight;
  playerSlot.style.transition = "";
}

function stopTyping() {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
}

function stopOpeningTimer() {
  if (openingTimer) {
    clearTimeout(openingTimer);
    openingTimer = null;
  }
}

function typeDialogueText(text, onComplete) {
  let textIndex = 0;
  stopTyping();
  typingText = text;
  typingCompleteAction = onComplete;
  dialogueText.textContent = "";

  function typeNextCharacter() {
    dialogueText.textContent += text.charAt(textIndex);
    textIndex += 1;

    if (textIndex < text.length) {
      typingTimer = setTimeout(typeNextCharacter, TYPE_SPEED);
      return;
    }

    typingTimer = null;
    typingText = "";
    typingCompleteAction = null;
    onComplete();
  }

  typeNextCharacter();
}

function completeTypingText() {
  if (!typingTimer) {
    return false;
  }

  const onComplete = typingCompleteAction;

  stopTyping();
  dialogueText.textContent = typingText;
  typingText = "";
  typingCompleteAction = null;

  if (onComplete) {
    onComplete();
  }

  return true;
}

function getDialogueParagraphs(act, dialogue) {
  const dialogueParagraphs = Array.isArray(dialogue.paragraphs) ? dialogue.paragraphs : [dialogue.text];

  if (currentRound === 0 && act.prologue && !dialogue.skipPrologue) {
    return [act.prologue, ...dialogueParagraphs];
  }

  return dialogueParagraphs;
}

function playDialogueParagraphs(paragraphs, paragraphIndex, options) {
  typeDialogueText(paragraphs[paragraphIndex], () => {
    if (paragraphIndex < paragraphs.length - 1) {
      showContinueHint([], () => playDialogueParagraphs(paragraphs, paragraphIndex + 1, options));
      return;
    }

    showContinueHint(options);
  });
}

function renderOptions(options) {
  activeOptions = options;
  optionList.innerHTML = "";

  activeOptions.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.className = "option-button";
    button.textContent = option.text;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      chooseOption(option, optionIndex);
    });
    optionList.appendChild(button);
  });
}

function showContinueHint(options, action = null) {
  activeOptions = options;
  continueAction = action;
  waitingForContinue = true;
  continueHint.classList.remove("hidden");
}

function showCurrentOptions() {
  if (completeTypingText()) {
    return;
  }

  if (!waitingForContinue) {
    return;
  }

  waitingForContinue = false;
  continueHint.classList.add("hidden");

  if (continueAction) {
    const action = continueAction;
    continueAction = null;
    action();
    return;
  }

  skipOpeningButton.classList.add("hidden");
  renderOptions(activeOptions);
}

function playAudio(audioElement, volume) {
  audioElement.volume = volume;
  audioElement.muted = isMuted;
  audioElement.play().catch(() => {
    console.warn("瀏覽器暫時阻擋音效播放，請再次互動後重試。");
  });
}

function updateMuteButton() {
  bgmAudio.muted = isMuted;
  rainAudio.muted = isMuted;
  muteButton.textContent = isMuted ? "取消靜音" : "靜音";
}

function toggleMute() {
  isMuted = !isMuted;
  updateMuteButton();
}

function startOpeningAudio() {
  playAudio(bgmAudio, 0.38);
  playAudio(rainAudio, 0.55);
}

function stopGameAudio() {
  bgmAudio.pause();
  rainAudio.pause();
  bgmAudio.currentTime = 0;
  rainAudio.currentTime = 0;
}

function updateSceneBackground(isOpening, backgroundImage) {
  if (isOpening) {
    backgroundPlaceholder.style.backgroundImage = `url("${gameData.opening.image}")`;
    backgroundPlaceholder.textContent = "";
    sceneArea.classList.add("opening-scene");
    skipOpeningButton.classList.remove("hidden");
    return;
  }

  backgroundPlaceholder.style.backgroundImage = backgroundImage ? `url("${backgroundImage}")` : "";
  backgroundPlaceholder.style.backgroundSize = backgroundImage ? "cover" : "";
  backgroundPlaceholder.style.backgroundPosition = backgroundImage ? "center" : "";
  backgroundPlaceholder.textContent = backgroundImage ? "" : "Background Placeholder";
  sceneArea.classList.remove("opening-scene");
  skipOpeningButton.classList.add("hidden");
}

function showSceneImage(imagePath) {
  backgroundPlaceholder.style.backgroundImage = imagePath ? `url("${imagePath}")` : "";
  backgroundPlaceholder.textContent = "";
  sceneArea.classList.add("opening-scene");
  skipOpeningButton.classList.add("hidden");
}

function getPassSceneImage(passScene) {
  if (passScene.images) {
    return passScene.images[playerGender];
  }

  return passScene.image;
}

function skipOpening() {
  if (currentRound !== 0 || currentScreen !== "dialogue") {
    return;
  }

  const dialogue = getCurrentDialogues()[currentRound];

  if (!dialogue) {
    return;
  }

  stopOpeningTimer();
  stopTyping();
  typingText = "";
  typingCompleteAction = null;
  pendingOpeningText = null;
  continueAction = null;
  waitingForContinue = false;
  continueHint.classList.add("hidden");
  skipOpeningButton.classList.add("hidden");
  dialogueText.textContent = "前導劇情已跳過。";
  renderOptions(dialogue.options);
}

function playPendingOpeningText() {
  openingTimer = null;

  if (pendingOpeningText) {
    pendingOpeningText();
  }
}

function isValidSaveData(saveData) {
  if (!saveData || typeof saveData !== "object") {
    return false;
  }

  const validScreens = ["start", "gender", "dialogue", "ending"];
  const validGender = saveData.playerGender === "male" || saveData.playerGender === "female";
  const saveAct = Number.isInteger(saveData.currentAct) ? saveData.currentAct : 0;
  const validAct = saveAct >= 0 && saveAct < gameData.acts.length;
  const routeLength = validGender && validAct ? gameData.acts[saveAct].routes[saveData.playerGender].length : 0;
  const validScreen = validScreens.includes(saveData.currentScreen);
  const validRound = Number.isInteger(saveData.currentRound) && saveData.currentRound >= 0 && saveData.currentRound <= routeLength;
  const validAffection = Number.isInteger(saveData.affection) && saveData.affection >= 0 && saveData.affection <= maxAffection;
  const validHistory = Array.isArray(saveData.choiceHistory);

  if (!validAct || !validScreen || !validRound || !validAffection || !validHistory) {
    return false;
  }

  if (saveData.currentScreen === "dialogue") {
    return validGender && saveData.currentRound <= routeLength;
  }

  if (saveData.currentScreen === "ending") {
    return validGender && saveData.currentRound === routeLength;
  }

  return true;
}

function clearSavedGame() {
  localStorage.removeItem(SAVE_KEY);
  updateSaveButtons();
}

function handleClearSaveClick() {
  if (!hasSavedGame()) {
    return;
  }

  if (window.confirm("確定要清除目前的遊戲進度嗎？")) {
    clearSavedGame();
  }
}

function loadSavedGame() {
  const savedText = localStorage.getItem(SAVE_KEY);

  if (!savedText) {
    return false;
  }

  try {
    const saveData = JSON.parse(savedText);

    if (!isValidSaveData(saveData)) {
      clearSavedGame();
      return false;
    }

    playerGender = saveData.playerGender || "";
    currentAct = Number.isInteger(saveData.currentAct) ? saveData.currentAct : 0;
    currentRound = saveData.currentRound;
    affection = saveData.affection;
    choiceHistory = Array.isArray(saveData.choiceHistory) ? saveData.choiceHistory : [];
    currentScreen = saveData.currentScreen || "start";
  } catch (error) {
    clearSavedGame();
    return false;
  }

  if (currentScreen === "dialogue") {
    startOpeningAudio();
    showScreen("dialogue");

    if (currentRound >= getCurrentDialogues().length && currentAct < gameData.acts.length - 1) {
      if (affection >= getCurrentAct().passScore) {
        showActPassScene(getCurrentAct());
        return true;
      }

      showEnding(false, getCurrentAct().failEnding);
      return true;
    }

    showDialogue();
  }

  if (currentScreen === "ending") {
    const isFinalAct = currentAct >= gameData.acts.length - 1;
    const savedEnding = isFinalAct ? null : getCurrentAct().failEnding;
    showEnding(false, savedEnding);
    return true;
  }

  showScreen(currentScreen);
  return true;
}

function showScreen(screenName) {
  Object.values(screens).forEach((screen) => {
    screen.classList.remove("active");
  });

  currentScreen = screenName;
  screens[screenName].classList.add("active");
}

function updateAffectionMeter() {
  const affectionPercent = Math.max(0, Math.min(affection, maxAffection)) / maxAffection * 100;
  affectionFill.style.width = `${affectionPercent}%`;
}

function startGame() {
  stopTyping();
  stopOpeningTimer();
  stopGameAudio();
  clearSavedGame();
  playerGender = "";
  currentAct = 0;
  currentRound = 0;
  affection = 0;
  choiceHistory = [];
  activeOptions = [];
  waitingForContinue = false;
  showScreen("gender");
}

function selectGender(gender) {
  playerGender = gender;
  currentAct = 0;
  currentRound = 0;
  affection = 0;
  choiceHistory = [];
  showScreen("dialogue");
  startOpeningAudio();
  showDialogue();
  saveGame();
}

function showDialogue() {
  stopOpeningTimer();
  const act = getCurrentAct();
  const dialogues = getCurrentDialogues();
  const dialogue = dialogues[currentRound];
  const isOpening = currentAct === 0 && currentRound === 0;
  const paragraphs = getDialogueParagraphs(act, dialogue);
  roundLabel.textContent = `${act.title} - Round ${currentRound + 1} / ${dialogues.length}`;
  const genderOption = gameData.genderOptions.find((option) => option.value === playerGender);
  playerLabel.textContent = genderOption ? genderOption.label : "主角";
  scoreLabel.textContent = `本幕關係進展 ${affection}`;
  updateAffectionMeter();
  updateCharacterPortraits(dialogue);
  if (currentRound === 0 && currentAct > 0) {
    hidePlayerPortraitImmediately();
  }
  updateSceneBackground(isOpening, dialogue.background || act.background);
  activeOptions = [];
  waitingForContinue = false;
  continueHint.classList.add("hidden");
  optionList.innerHTML = "";

  pendingOpeningText = function () {
    playDialogueParagraphs(paragraphs, 0, dialogue.options);
  };

  if (isOpening) {
    dialogueText.textContent = "";
    openingTimer = setTimeout(playPendingOpeningText, gameData.opening.delayBeforeText);
    return;
  }

  pendingOpeningText = null;
  playDialogueParagraphs(paragraphs, 0, dialogue.options);
}

function chooseOption(option, optionIndex) {
  choiceHistory.push({
    act: currentAct + 1,
    round: currentRound + 1,
    optionIndex,
    optionText: option.text,
    optionScore: option.affection
  });

  affection = Math.max(0, affection + option.affection);
  scoreLabel.textContent = `本幕關係進展 ${affection}`;
  updateAffectionMeter();

  if (option.skipPlayerResponse || currentRound === 0) {
    finishOptionChoice();
    return;
  }

  showPlayerResponse(option);
}

function showPlayerResponse(option) {
  stopTyping();
  optionList.innerHTML = "";
  continueHint.classList.add("hidden");
  activeOptions = [];
  waitingForContinue = false;
  updateCharacterPortraits({ playerExpression: option.playerExpression || "normal" }, "player-response");

  typeDialogueText(option.text, () => {
    showContinueHint([], finishOptionChoice);
  });
}

function finishOptionChoice() {
  currentRound += 1;

  const dialogues = getCurrentDialogues();

  if (currentRound >= dialogues.length) {
    handleActComplete();
    return;
  }

  showDialogue();
  saveGame();
}

function handleActComplete() {
  const act = getCurrentAct();
  const isFinalAct = currentAct >= gameData.acts.length - 1;

  if (isFinalAct) {
    showEnding();
    return;
  }

  if (affection >= act.passScore) {
    showActPassScene(act);
    return;
  }

  showEnding(true, act.failEnding);
}

function showActPassScene(act) {
  stopTyping();
  stopOpeningTimer();
  currentScreen = "dialogue";
  showSceneImage(getPassSceneImage(act.passScene));
  optionList.innerHTML = "";
  continueHint.classList.add("hidden");
  activeOptions = [];
  waitingForContinue = false;
  dialogueText.textContent = "";
  roundLabel.textContent = `${act.title} - 通過`;
  scoreLabel.textContent = `本幕關係進展 ${affection}`;
  updateAffectionMeter();
  saveGame();

  typeDialogueText(getGenderText(act.passScene), () => {
    showContinueHint([], goToNextAct);
  });
}

function goToNextAct() {
  currentAct += 1;
  currentRound = 0;
  affection = 0;
  showDialogue();
  saveGame();
}

function showEnding(shouldSave = true, forcedEnding = null) {
  stopTyping();
  stopOpeningTimer();
  scoreLabel.textContent = `本幕關係進展 ${affection}`;
  updateAffectionMeter();

  const ending = forcedEnding || gameData.endings.find((endingData) => {
    return affection >= endingData.minAffection && affection <= endingData.maxAffection;
  });

  endingTitle.textContent = ending.title;
  const endingImagePath = getEndingImage(ending);

  if (endingImagePath) {
    endingImage.src = endingImagePath;
    endingImage.alt = `${ending.title} CG`;
    endingImage.classList.remove("hidden");
  } else {
    endingImage.src = "";
    endingImage.classList.add("hidden");
  }

  endingText.textContent = getGenderText(ending);

  finalScore.textContent = `最終關係進展：${affection} / ${maxAffection}`;
  showScreen("ending");

  if (shouldSave) {
    saveGame();
  }
}

function getGenderText(data) {
  if (data.texts && data.texts[playerGender]) {
    return data.texts[playerGender];
  }

  return data.text || "";
}

function getEndingImage(ending) {
  if (ending.images) {
    return ending.images[playerGender];
  }

  return ending.image || "";
}

function restartGame() {
  stopTyping();
  stopOpeningTimer();
  stopGameAudio();
  clearSavedGame();
  playerGender = "";
  currentAct = 0;
  currentRound = 0;
  affection = 0;
  choiceHistory = [];
  activeOptions = [];
  waitingForContinue = false;
  showScreen("start");
}

startButton.addEventListener("click", startGame);
continueButton.addEventListener("click", loadSavedGame);
clearSaveButton.addEventListener("click", handleClearSaveClick);
restartButton.addEventListener("click", restartGame);
skipOpeningButton.addEventListener("click", skipOpening);
muteButton.addEventListener("click", toggleMute);
dialogueBox.addEventListener("click", showCurrentOptions);

genderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectGender(button.dataset.gender);
  });
});

setupGameDataText();
updateMuteButton();
updateSaveButtons();
