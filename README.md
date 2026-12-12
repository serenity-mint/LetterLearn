# ✏️ LetterLearn — Hindi & Malayalam Letter Tracing Game

A kid-friendly, gamified web app for learning to write **Hindi (हिन्दी)** and **Malayalam (മലയാളം)** letters by tracing them, testing memory, and collecting stars.

**Zero backend, zero build tools, zero installation required** — runs directly in any modern browser on Windows (just double-click `index.html`).

---

## ✨ Features

- **Two Languages, Organized by Alphabet Categories**
  - **Hindi (हिन्दी — 49 letters):** स्वर (Vowels), क - च वर्ग, ट - त वर्ग, प - य वर्ग, श - ज्ञ वर्ग
  - **Malayalam (മലയാളം — 56 letters):** സ്വരാക്ഷരങ്ങൾ (Vowels), ക - ഞ, ട - ന, പ - വ, ശ - റ, ചില്ലക്ഷരങ്ങൾ (Chillu)
- **Two-Step Learning & Verification**
  1. **Step 1 — Guided Trace:** Trace over a large dashed letter guide with live `Traced %` and `Accuracy %` tracking. Missed sections are highlighted in orange and off-track lines in red.
  2. **Step 2 — Memory Test:** The guide hides so your child writes the letter from memory (with a quick **👀 Peek** helper if needed). Shape, proportions, coverage, and accuracy are verified before awarding a star.
- **Gamified Rewards**
  - Top **Star Counter** with `+1 ⭐` pop animation and confetti burst.
  - Visual **Star Tower** (vertical stack of stars) that grows upward with every mastered letter in the category.
- **Bundled Native Letter Audio**
  - Plays authentic Hindi (`.mp3`) and Malayalam (`.wav`) letter pronunciations automatically when each letter loads, plus a **🔊 Hear** button to replay anytime—works completely offline.
- **Progress Persistence & Replay**
  - Progress is saved locally in `localStorage`.
  - Tap any completed `⭐` letter in **Letter Journey** to restart and practice from that letter onward.
- **Fun Drawing Tools**
  - Works with mouse, trackpad, touch, or stylus, with **Magic Rainbow** and solid crayon colors, **Undo**, and **Clear**.

---

## 📸 Screenshots

### 1. Choose a Language
![Language Selection Screen](screenshots/01-language-select.png)

### 2. Pick a Letter Category
![Category Selection Screen](screenshots/02-category-select.png)

### 3. Step 1 — Guided Tracing with Live Accuracy Meter
![Guided Tracing Screen](screenshots/03-guided-trace.png)

### 4. Step 2 — Hidden Memory Test & Star Tower
![Memory Test Screen](screenshots/04-memory-test.png)

---

## 🚀 Getting Started

1. Clone or download this repository:
   ```bash
   git clone https://github.com/<your-username>/LetterLearn.git
   ```
2. Open the folder and double-click **`index.html`** in **Microsoft Edge**, **Chrome**, or **Firefox**.
   *(No Node.js, Python, or backend server is needed at runtime.)*

---

## 📁 Project Structure

```text
LetterLearn/
├── index.html          # Main app shell & screens
├── styles.css          # Kid-friendly UI, Star Tower & animations
├── data.js             # Hindi (49) & Malayalam (56) alphabet categories & phonetics
├── audio.js            # Native letter audio player & Web Audio sound effects
├── tracer.js           # Canvas drawing engine & 2-stage shape verification
├── app.js              # Game state, localStorage persistence & UI controller
├── sounds/
│   ├── hindi/          # 49 native Hindi pronunciation clips (.mp3)
│   └── malayalam/      # 56 native Malayalam pronunciation clips (.wav)
└── screenshots/        # Screenshots used in this README
```

---

## 🙏 Audio Attribution

- Native Malayalam letter recordings (`sounds/malayalam/*.wav`) are sourced from [Wikimedia Commons — Pronunciation of Malayalam letters](https://commons.wikimedia.org/wiki/Category:Pronunciation_of_Malayalam_letters) (recorded via Lingua Libre by **Vis M**, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
