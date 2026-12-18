(function () {
  const ASSETS = {
    coverLabel: "開始封面",
    coverSrc: "./start-cover.jpg",
    lobbyLabel: "大廳背景",
    lobbySrc: "./lobby-bg.jpg",
    cabinetLabel: "正視櫃子",
    cabinetSrc: "./cabinet-front.jpg",
    pipSrc: "./badge-false-cleverness-pip.jpg",
    typewriterLabel: "打字機頁面",
    typewriterSrc: "./typewriter.jpg",
    modeConfirmBgSrc: "./mode-confirm-bg.jpg"
  };

  const BADGES = [
    {
      id: "badge-timely-awakening",
      slug: "timely-awakening",
      fileName: "badge-timely-awakening.jpg",
      src: "./badge-timely-awakening.jpg",
      name: "及時醒悟",
      category: "普通徽章",
      meaning: "一般徽章說明：此徽章目前以普通模式呈現，詳細內容尚未實裝。"
    },
    {
      id: "badge-false-cleverness",
      slug: "false-cleverness",
      fileName: "badge-false-cleverness.jpg",
      src: "./badge-false-cleverness.jpg",
      name: "自作聰明",
      category: "劇情／市民／調查員",
      meaning:
        "再巧妙的隱瞞與藏匿，在多方查證與紀錄比對下終究會被揭破；所有掩飾皆是徒勞，抱持僥倖心理只會淪為「掩耳盜鈴」。"
    },
    {
      id: "badge-no-escape",
      slug: "no-escape",
      fileName: "badge-no-escape.jpg",
      src: "./badge-no-escape.jpg",
      name: "法網難逃",
      category: "普通徽章",
      meaning: "一般徽章說明：此徽章目前以普通模式呈現，詳細內容尚未實裝。"
    }
  ];

  const STORY_PASSWORDS = {
    "28361212": {
      storyKey: "century_tender",
      storyName: "《世紀標案》",
      idCardValue: "century_tender"
    },
    "88001999": {
      storyKey: "missing_attendance",
      storyName: "《消失的它》",
      idCardValue: "missing_attendance"
    }
  };

  // 每段文字支援 type: "plain" | "red" | "feature"，讓逐字打字時也能精準上色
  const NOTEBOOK_SEGMENTS = [
    { type: "feature", text: "【雙線卷宗・真相還原】" },
    { type: "plain", text: " 輸入 8 位數熱線密碼，解鎖對應案件並進入模式確認：\n\n" },

    { type: "plain", text: "主題一：" },
    { type: "red", text: "《世紀標案》" },
    { type: "plain", text: "（改編歐文龍巨額貪腐案）\n" },
    { type: "plain", text: "舉報熱線／密碼：" },
    { type: "red", text: "2836 1212" },
    { type: "plain", text: "（廉政公署舉報投訴熱線）\n" },
    { type: "plain", text: "案件焦點：涉案金額龐大、工程標案暗潮洶湧，揭示 " },
    { type: "feature", text: "權錢交易・廉潔防線・勇於舉報" },
    { type: "plain", text: "。\n\n" },

    { type: "plain", text: "主題二：" },
    { type: "red", text: "《消失的它》" },
    { type: "plain", text: "（改編公職人員集體偽造出勤案）\n" },
    { type: "plain", text: "舉報熱線／密碼：" },
    { type: "red", text: "8800 1999" },
    { type: "plain", text: "（紀律監管及投訴處理科：for司法警察局內部人員）\n" },
    { type: "plain", text: "案件焦點：虛報在職紀錄、謊報出勤騙取報酬，直擊 " },
    { type: "feature", text: "公職詐騙・紀律紅線・守護公務秩序" },
    { type: "plain", text: "。" }
  ];

  const TOTAL_NOTEBOOK_CHARS = NOTEBOOK_SEGMENTS.reduce(
    (sum, seg) => sum + seg.text.length,
    0
  );

  const MAX_DIGITS = 8;
  const MAX_WRONG_ATTEMPTS = 4;
  const PUZZLE_TIME_LIMIT_SEC = 90;
  const CHAR_INTERVAL_MS = 22;

  const UNFOLD_DURATION_MS = 1150;
  const CABINET_CROSSFADE_MS = 480;
  const EYELID_CLOSE_MS = 160;
  const EYELID_BLINK_PAUSE_MS = 125;
  const EYELID_OPEN_MS = 225;

  const coverScreen = document.getElementById("coverScreen");
  const dossierTransition = document.getElementById("dossierTransition");
  const lobbyScreen = document.getElementById("lobbyScreen");
  const lobbyTypewriterHotspot = document.getElementById("lobbyTypewriterHotspot");
  const lobbyBadgeCabinetHotspot = document.getElementById("lobbyBadgeCabinetHotspot");

  const cabinetScreen = document.getElementById("cabinetScreen");
  const cabinetReturnLobbyBtn = document.getElementById("cabinetReturnLobbyBtn");
  const cabinetHotspots = Array.from(document.querySelectorAll(".cabinet-hotspot"));
  const falseClevernessFullbgLayer = document.getElementById("falseClevernessFullbgLayer");
  const falseClevernessPhotoBox = document.getElementById("falseClevernessPhotoBox");
  const falseClevernessConfirmBtn = document.getElementById("falseClevernessConfirmBtn");
  const returnCabinetBtn = document.getElementById("returnCabinetBtn");
  const badgeInspectBackdrop = document.getElementById("badgeInspectBackdrop");
  const badgeInspectStage = document.getElementById("badgeInspectStage");
  const badgeDetailHeader = document.getElementById("badgeDetailHeader");
  const badgePipCard = document.getElementById("badgePipCard");
  const badgeInspectEnlarged = document.getElementById("badgeInspectEnlarged");
  const badgePreviewName = document.getElementById("badgePreviewName");
  const badgeCipherStatus = document.getElementById("badgeCipherStatus");
  const badgeDetailCategory = document.getElementById("badgeDetailCategory");
  const badgeDetailTitle = document.getElementById("badgeDetailTitle");
  const badgeDetailMeaning = document.getElementById("badgeDetailMeaning");
  const eyelidTransition = document.getElementById("eyelidTransition");

  const typewriterPage = document.getElementById("typewriter");
  const twReturnLobbyBtn = document.getElementById("twReturnLobbyBtn");
  const loadingBarFill = document.getElementById("loadingBarFill");
  const loadingDetail = document.getElementById("loadingDetail");

  const twDisplayBox = document.getElementById("twDisplayBox");
  const twDigitSlots = Array.from(document.querySelectorAll("#twDigitsSlots .tw-digit-slot"));
  const twStatusTag = document.getElementById("twStatusTag");
  const twPaperScroll = document.getElementById("twPaperScroll");
  const twTypedText = document.getElementById("twTypedText");
  const twResultLine = document.getElementById("twResultLine");

  const modeConfirmScreen = document.getElementById("modeConfirmScreen");
  const confirmedStorySlot = document.getElementById("confirmedStorySlot");
  const confirmedStoryName = document.getElementById("confirmedStoryName");

  let isRunning = false;
  let isCabinetTransitioning = false;

  let twState = "typing";
  let rafId = null;
  let startTimestamp = null;
  let typedIndex = 0;
  let enteredDigits = "";
  let wrongAttempts = 0;
  let remainingSeconds = PUZZLE_TIME_LIMIT_SEC;
  let countdownTimerId = null;

  let selectedStorySession = {
    storyKey: null,
    storyName: "",
    idCardValue: null,
    verifiedAt: null
  };

  function renderDigitsSlots() {
    for (let i = 0; i < MAX_DIGITS; i++) {
      twDigitSlots[i].textContent = enteredDigits[i] || "";
    }
  }

  function formatCountdownTag(prefix) {
    const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
    const secs = String(remainingSeconds % 60).padStart(2, "0");
    return `${prefix} ${mins}:${secs}`;
  }

  function stopCountdownTimer() {
    if (countdownTimerId !== null) {
      window.clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
  }

  function resetPuzzleSession(customMsg) {
    enteredDigits = "";
    wrongAttempts = 0;
    remainingSeconds = PUZZLE_TIME_LIMIT_SEC;
    twDisplayBox.classList.remove("is-alert");
    renderDigitsSlots();
    twResultLine.classList.remove("is-ok");
    twResultLine.textContent =
      customMsg ||
      `解謎已重置：請在 ${PUZZLE_TIME_LIMIT_SEC} 秒內輸入 8 位解鎖密碼（上限 ${MAX_WRONG_ATTEMPTS} 次錯誤）。`;
  }

  function startCountdownTimer() {
    stopCountdownTimer();
    countdownTimerId = window.setInterval(() => {
      if (!typewriterPage.classList.contains("is-active") || twState === "verified") {
        return;
      }
      remainingSeconds = Math.max(0, remainingSeconds - 1);
      twStatusTag.textContent = formatCountdownTag(twState);

      if (remainingSeconds <= 0) {
        stopCountdownTimer();
        twDisplayBox.classList.add("is-alert");
        resetPuzzleSession("倒數計時歸零，安全機制已重置密鑰輸入！");
        startCountdownTimer();
      }
    }, 1000);
  }

  function initCover() {
    const testCover = new Image();
    testCover.onload = () => {
      coverScreen.style.backgroundImage = `url("${ASSETS.coverSrc}")`;
    };
    testCover.onerror = () => {
      coverScreen.style.backgroundImage = "none";
    };
    testCover.src = ASSETS.coverSrc;
  }

  function initSharedModeConfirmBackground() {
    if (!modeConfirmScreen || !ASSETS.modeConfirmBgSrc) return;
    const img = new Image();
    img.onload = () => {
      modeConfirmScreen.style.backgroundImage = `url("${ASSETS.modeConfirmBgSrc}")`;
    };
    img.onerror = () => {
      modeConfirmScreen.style.backgroundImage = "none";
    };
    img.src = ASSETS.modeConfirmBgSrc;
  }

  function loadLobbyAssetsAndState() {
    return new Promise((resolve) => {
      loadingBarFill.style.width = "35%";
      loadingDetail.textContent = `正在讀取 ${ASSETS.lobbyLabel} (${ASSETS.lobbySrc})...`;

      const img = new Image();
      const finishLoad = () => {
        loadingBarFill.style.width = "85%";
        loadingDetail.textContent = "正在整理卷宗與大廳狀態...";

        window.setTimeout(() => {
          loadingBarFill.style.width = "100%";
          loadingDetail.textContent = "讀取完成";
          resolve();
        }, 300);
      };

      img.onload = () => {
        lobbyScreen.style.backgroundImage = `url("${ASSETS.lobbySrc}")`;
        finishLoad();
      };

      img.onerror = () => {
        lobbyScreen.style.backgroundImage = "none";
        finishLoad();
      };

      img.src = ASSETS.lobbySrc;
    });
  }

  function waitDossierUnfold() {
    return new Promise((resolve) => {
      dossierTransition.classList.add("is-active");
      void dossierTransition.offsetWidth;
      dossierTransition.classList.add("is-unfolding");

      window.setTimeout(() => {
        resolve();
      }, UNFOLD_DURATION_MS);
    });
  }

  async function handleStartClick() {
    if (isRunning) return;
    isRunning = true;

    coverScreen.classList.add("is-hidden");

    await Promise.all([
      waitDossierUnfold(),
      loadLobbyAssetsAndState()
    ]);

    dossierTransition.classList.remove("is-unfolding");
    dossierTransition.classList.remove("is-active");
    lobbyScreen.classList.add("is-entered");
  }

  function ensureCabinetBackground() {
    if (cabinetScreen.dataset.bgLoaded) return;
    cabinetScreen.dataset.bgLoaded = "1";
    const img = new Image();
    img.onload = () => {
      cabinetScreen.style.backgroundImage = `url("${ASSETS.cabinetSrc}")`;
    };
    img.onerror = () => {
      cabinetScreen.style.backgroundImage = "none";
    };
    img.src = ASSETS.cabinetSrc;

    const pipImg = new Image();
    pipImg.onload = () => {
      badgePipCard.dataset.pipLoaded = "1";
    };
    pipImg.onerror = () => {
      badgePipCard.dataset.pipLoaded = "0";
    };
    pipImg.src = ASSETS.pipSrc;
  }

  function openBadgeInspect(index) {
    const badge = BADGES[index];
    if (!badge) return;

    const isFalseCleverness = badge.slug === "false-cleverness";
    cabinetScreen.classList.remove("is-shifting-up-right");

    if (isFalseCleverness) {
      badgeInspectBackdrop.classList.remove("is-open");
      badgeInspectBackdrop.setAttribute("aria-hidden", "true");
      falseClevernessPhotoBox.style.backgroundImage = `url("${ASSETS.pipSrc}")`;
      falseClevernessFullbgLayer.classList.add("is-open");
      falseClevernessFullbgLayer.setAttribute("aria-hidden", "false");
      return;
    }

    falseClevernessFullbgLayer.classList.remove("is-open");
    falseClevernessFullbgLayer.setAttribute("aria-hidden", "true");
    badgeInspectEnlarged.dataset.badgeSlug = badge.slug;
    badgeInspectEnlarged.style.backgroundImage = `url("${badge.src}")`;
    badgePreviewName.textContent = badge.name;
    badgeDetailCategory.textContent = `分類：${badge.category}`;
    badgeDetailTitle.textContent = badge.name;

    badgeDetailHeader.textContent = "徽章檔案檢視（普通）";
    badgePipCard.classList.add("is-standard");
    badgePipCard.style.backgroundImage = "none";
    badgeCipherStatus.textContent = "STANDARD // NORMAL MODE";
    badgeDetailMeaning.textContent = badge.meaning;

    badgeInspectBackdrop.classList.add("is-open");
    badgeInspectBackdrop.setAttribute("aria-hidden", "false");

    void badgeInspectStage.offsetWidth;
    badgeInspectStage.classList.remove("is-reanimating");
    void badgeInspectStage.offsetWidth;
    badgeInspectStage.classList.add("is-reanimating");
  }

  function resetBadgeInspectState() {
    falseClevernessFullbgLayer.classList.remove("is-open");
    falseClevernessFullbgLayer.setAttribute("aria-hidden", "true");
    badgeInspectBackdrop.classList.remove("is-open");
    badgeInspectBackdrop.setAttribute("aria-hidden", "true");
    cabinetScreen.classList.remove("is-shifting-up-right");
  }

  function enterBadgeCabinet() {
    if (isCabinetTransitioning) return;
    isCabinetTransitioning = true;

    ensureCabinetBackground();
    resetBadgeInspectState();

    cabinetScreen.classList.add("is-active");
    cabinetScreen.classList.remove("is-visible");
    lobbyScreen.classList.remove("is-hidden");

    void cabinetScreen.offsetWidth;
    lobbyScreen.classList.add("is-zooming-out");
    cabinetScreen.classList.add("is-visible");

    window.setTimeout(() => {
      lobbyScreen.classList.add("is-hidden");
      lobbyScreen.classList.remove("is-zooming-out");
      isCabinetTransitioning = false;
    }, CABINET_CROSSFADE_MS);
  }

  function returnToLobbyFromCabinet() {
    if (isCabinetTransitioning) return;
    isCabinetTransitioning = true;

    resetBadgeInspectState();
    cabinetScreen.classList.remove("is-visible");
    cabinetScreen.classList.remove("is-active");
    lobbyScreen.classList.remove("is-hidden");
    lobbyScreen.classList.remove("is-zooming-out");
    lobbyScreen.classList.add("is-entered");
    isCabinetTransitioning = false;
  }

  function handleReturnToCabinetClick() {
    if (isCabinetTransitioning || !cabinetScreen.classList.contains("is-active")) return;
    isCabinetTransitioning = true;

    cabinetScreen.classList.add("is-shifting-up-right");
    eyelidTransition.classList.add("is-active");
    eyelidTransition.classList.remove("is-opening");
    void eyelidTransition.offsetWidth;
    eyelidTransition.classList.add("is-closed");

    window.setTimeout(() => {
      resetBadgeInspectState();
      cabinetScreen.scrollTop = 0;
    }, EYELID_CLOSE_MS);

    window.setTimeout(() => {
      eyelidTransition.classList.remove("is-closed");
      eyelidTransition.classList.add("is-opening");

      window.setTimeout(() => {
        eyelidTransition.classList.remove("is-opening");
        eyelidTransition.classList.remove("is-active");
        isCabinetTransitioning = false;
      }, EYELID_OPEN_MS);
    }, EYELID_CLOSE_MS + EYELID_BLINK_PAUSE_MS);
  }

  function setTwState(nextState) {
    twState = nextState;
    twStatusTag.textContent = formatCountdownTag(nextState);
  }

  function buildTypedFragment(limitChars) {
    const frag = document.createDocumentFragment();
    let remaining = limitChars;

    for (let i = 0; i < NOTEBOOK_SEGMENTS.length && remaining > 0; i++) {
      const seg = NOTEBOOK_SEGMENTS[i];
      const sliceText = seg.text.slice(0, remaining);
      remaining -= sliceText.length;

      if (seg.type === "red") {
        const span = document.createElement("span");
        span.className = "tw-red-key";
        span.textContent = sliceText;
        frag.appendChild(span);
      } else if (seg.type === "feature") {
        const span = document.createElement("span");
        span.className = "tw-feature-tag";
        span.textContent = sliceText;
        frag.appendChild(span);
      } else {
        frag.appendChild(document.createTextNode(sliceText));
      }
    }

    return frag;
  }

  function renderTwPaper() {
    twTypedText.replaceChildren(buildTypedFragment(typedIndex));
    const cursor = document.createElement("span");
    cursor.className = "tw-cursor";
    cursor.setAttribute("aria-hidden", "true");
    twTypedText.appendChild(cursor);
    twPaperScroll.scrollTop = twPaperScroll.scrollHeight;
  }

  function stopTwRaf() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function stepTwTyping(timestamp) {
    if (startTimestamp === null) {
      startTimestamp = timestamp;
    }
    const elapsed = timestamp - startTimestamp;
    const nextIdx = Math.min(
      TOTAL_NOTEBOOK_CHARS,
      Math.floor(elapsed / CHAR_INTERVAL_MS)
    );

    if (nextIdx !== typedIndex) {
      typedIndex = nextIdx;
      renderTwPaper();
    }

    if (typedIndex >= TOTAL_NOTEBOOK_CHARS) {
      stopTwRaf();
      setTwState("waiting_input");
      return;
    }

    rafId = requestAnimationFrame(stepTwTyping);
  }

  function startTwTyping() {
    stopTwRaf();
    typedIndex = 0;
    startTimestamp = null;
    setTwState("typing");
    renderTwPaper();
    rafId = requestAnimationFrame(stepTwTyping);
  }

  function enterTypewriterPage() {
    modeConfirmScreen.classList.remove("is-active");
    lobbyScreen.classList.add("is-hidden");
    typewriterPage.classList.add("is-active");
    wrongAttempts = 0;
    remainingSeconds = PUZZLE_TIME_LIMIT_SEC;
    enteredDigits = "";
    twDisplayBox.classList.remove("is-alert");
    renderDigitsSlots();
    twResultLine.textContent = `請輸入主題解鎖密碼並按「確認」（剩餘 ${MAX_WRONG_ATTEMPTS} 次試錯機會）。`;
    twResultLine.classList.remove("is-ok");
    startTwTyping();
    startCountdownTimer();
  }

  function returnToLobbyFromTypewriter() {
    stopTwRaf();
    stopCountdownTimer();
    typewriterPage.classList.remove("is-active");
    modeConfirmScreen.classList.remove("is-active");
    lobbyScreen.classList.remove("is-hidden");
    lobbyScreen.classList.remove("is-zooming-out");
    lobbyScreen.classList.add("is-entered");
  }

  function markStoryNameInConfirmScreen(sessionData) {
    initSharedModeConfirmBackground();
    confirmedStorySlot.setAttribute("data-story-name", sessionData.storyName || "");
    confirmedStoryName.textContent = sessionData.storyName || "";
  }

  function enterModeConfirmScreen(matchedStory) {
    stopCountdownTimer();
    setTwState("verified");

    selectedStorySession = {
      storyKey: matchedStory.storyKey,
      storyName: matchedStory.storyName,
      idCardValue: matchedStory.idCardValue,
      verifiedAt: new Date().toISOString()
    };

    try {
      sessionStorage.setItem("selectedStorySession", JSON.stringify(selectedStorySession));
      sessionStorage.setItem("selectedStoryName", matchedStory.storyName);
      sessionStorage.setItem("selectedIdCardValue", matchedStory.idCardValue);
    } catch (err) {
      // 忽略儲存空間受限錯誤
    }

    markStoryNameInConfirmScreen(selectedStorySession);

    typewriterPage.classList.remove("is-active");
    modeConfirmScreen.classList.add("is-active");
  }

  function handleKeyPress(key) {
    if (!typewriterPage.classList.contains("is-active")) return;

    if (twState === "typing") {
      stopTwRaf();
      typedIndex = TOTAL_NOTEBOOK_CHARS;
      renderTwPaper();
      setTwState("waiting_input");
    }

    twDisplayBox.classList.remove("is-alert");
    twResultLine.classList.remove("is-ok");

    if (key === "DELETE") {
      enteredDigits = enteredDigits.slice(0, -1);
      renderDigitsSlots();
      twResultLine.textContent = `已刪除一位，目前輸入「${enteredDigits || "空"}」。`;
      return;
    }

    if (key === "CONFIRM") {
      const matchedStory = STORY_PASSWORDS[enteredDigits];
      if (matchedStory) {
        enterModeConfirmScreen(matchedStory);
      } else {
        wrongAttempts += 1;
        const leftAttempts = MAX_WRONG_ATTEMPTS - wrongAttempts;
        twDisplayBox.classList.add("is-alert");

        if (leftAttempts <= 0) {
          resetPuzzleSession("錯誤達上限 4 次，安全鎖定已清空輸入並重新計時！");
        } else {
          enteredDigits = "";
          renderDigitsSlots();
          twResultLine.textContent = `密碼錯誤，剩餘 ${leftAttempts} 次試錯機會。`;
        }
      }
      return;
    }

    if (/^[0-9]$/.test(key)) {
      if (enteredDigits.length >= MAX_DIGITS) {
        twResultLine.textContent = `已達 ${MAX_DIGITS} 位上限，請按「確認」驗證或按「刪除」修改。`;
        return;
      }
      enteredDigits += key;
      renderDigitsSlots();
      twResultLine.textContent = `已輸入 ${enteredDigits.length}/${MAX_DIGITS} 位數字。`;
    }
  }

  initCover();
  initSharedModeConfirmBackground();

  coverScreen.addEventListener("click", handleStartClick);
  coverScreen.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleStartClick();
    }
  });

  lobbyTypewriterHotspot.addEventListener("click", enterTypewriterPage);
  lobbyTypewriterHotspot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      enterTypewriterPage();
    }
  });

  lobbyBadgeCabinetHotspot.addEventListener("click", enterBadgeCabinet);
  lobbyBadgeCabinetHotspot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      enterBadgeCabinet();
    }
  });

  cabinetReturnLobbyBtn.addEventListener("click", returnToLobbyFromCabinet);

  cabinetHotspots.forEach((hotspot) => {
    const idx = Number(hotspot.getAttribute("data-badge-index"));
    hotspot.addEventListener("click", () => openBadgeInspect(idx));
    hotspot.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openBadgeInspect(idx);
      }
    });
  });

  falseClevernessConfirmBtn.addEventListener("click", handleReturnToCabinetClick);
  falseClevernessConfirmBtn.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleReturnToCabinetClick();
    }
  });

  returnCabinetBtn.addEventListener("click", handleReturnToCabinetClick);
  twReturnLobbyBtn.addEventListener("click", returnToLobbyFromTypewriter);

  document.querySelectorAll(".tw-key-box").forEach((box) => {
    box.addEventListener("click", () => {
      const key = box.getAttribute("data-key");
      box.classList.add("is-hit");
      window.setTimeout(() => box.classList.remove("is-hit"), 120);
      handleKeyPress(key);
    });
  });
})();