# Handoff: Fairytale — Chinese Conversation Mission Planner

## Overview
A mobile screen flow for "Fairytale," a Mandarin Chinese speaking-practice app. Users pick a scene (browse by theme, get a random "surprise" scene, or build one from their own lesson notes), choose a practice format — guided **speaking missions** or **translation practice** — and work through AI-generated prompts tied to that scene. Tracks a daily scene-completion streak.

## About the Design Files
The bundled HTML file is a **design reference**, not production code. It's a single-file interactive prototype (inline styles, a lightweight custom component runtime) built to demonstrate layout, states, and flow. The task is to **recreate this design in the target codebase's existing environment** (React Native, SwiftUI, Android/Compose, or whatever the app already uses) following its existing component library, navigation patterns, and state-management conventions — not to ship this HTML directly. If no mobile framework exists yet for this product, choose the most appropriate one for the team.

## Fidelity
**High-fidelity.** Colors, typography, spacing, copy, and interaction states shown are final-intent — recreate pixel-close using the target platform's UI primitives.

## Screen size
Designed as a phone screen, 390×844 (iPhone-sized viewport), content scrolling vertically within that frame.

## Screens / Views

### 1. Home
- **Purpose**: Entry point — shows today's progress, and three ways to start: Surprise me (random scene), Choose a specific scenario (browse), Build from a lesson.
- **Layout**: Column, padding 52px top / 28px sides / 36px bottom. Header row (icon badge 56×56 + title). Below: vertical stack with 26px gaps.
- **Components**:
  - App icon badge: 56×56, 9px radius, background `#BC4A3C`, white "童" glyph, Noto Serif SC 700 30px.
  - Title: "Fairytale" (Noto Serif SC 600 18px, `#2A2622`) + subtitle "童话 · tóng huà" (12px, `#A89F90`).
  - Headline: "Pick a scene. Get your speaking missions." — Noto Serif SC 600 27px/1.16, `#2A2622`.
  - **Progress card**: white (`#FFFEFB`) card, 1px border `#ECE5D8`, 18px radius, 19/20px padding.
    - Row: "TODAY'S PROGRESS" label (11px uppercase, letter-spacing .2em, `#AEA593`) + streak pill (background `#F6E5E1`, border `#ECD2CB`, text `#A8483B`, small dot, text e.g. "3-day streak" or "Start your streak").
    - Big number row: done count (Noto Serif SC 600 34px, `#2A2622`) + "/ 3 scenes planned" (14px `#9A9183`).
    - Progress bar: 3 segments, 8px tall, pill radius, filled segments `#BC4A3C`, unfilled `#ECE5D8`, 6px gap.
    - Caption below (13px, `#9A9183`): "N more to reach today's goal" or "Daily goal reached — nice work."
  - **Difficulty selector** (for Surprise): label "DIFFICULTY" (11px uppercase `#AEA593`), segmented control with 4 options (Any / Easy / Medium / Hard) — track background `#ECE5D8`, 12px radius, 4px padding; selected segment white `#FFFEFB` with subtle shadow, text `#2A2622` 600 12px; unselected transparent, text `#9A9183`.
  - **Surprise me button**: full width, `#BC4A3C` background, white text, 16px radius, 20px padding, 17px 600 text, ↻ icon left / → icon right, shadow `0 6px 18px rgba(188,74,60,.26)`. Hover darkens to `#A93D30`.
  - Caption under button (12px `#AEA593`): e.g. "A random scene from 156 everyday situations" or "A random Easy scene — 42 to choose from".
  - "or" divider: two 1px lines `#E2DBCC` either side of uppercase "or" label (11px `#B7AE9D`).
  - Two secondary buttons, outlined (1px `#D9D2C4`, transparent bg, 16px radius, 16px padding, 15px 600 text `#3A352F`, trailing `›` chevron): "Choose a specific scenario" and "Build from a lesson." Hover: border → `#BBD0C4`, text → `#2A2622`.

### 2. Build from a lesson
- **Purpose**: User types vocabulary/grammar they just studied; app invents a scene using it.
- **Layout**: Back button top-left ("‹ Back"). Header: 50×50 badge "课" + "From your lesson" / "课时 · kèshí". Body copy (14px `#8A8278`) explaining the feature.
- **Components**:
  - Textarea "Words & phrases" (label 11px uppercase `#AEA593`) — placeholder "e.g. 喜欢 (to like), 宠物 (pet), 猫, 狗, 可爱…", white bg, border `#E2DBCC`, 14px radius, min-height 84px.
  - Textarea "Grammar points" — placeholder "e.g. using 有 to express possession; …的 for descriptions", min-height 72px.
  - Difficulty segmented control (Easy/Medium/Hard), same style as Home.
  - Primary button "Build my missions →" (same style as Surprise me but full-width in this context).
  - Helper caption: "A scene and goals tailored to your lesson" once ready, else "Add a few words or a grammar point to begin." (disabled state — button is not literally disabled in the prototype, but treat empty inputs as the not-ready state.)

### 3. Browse scenarios (Categories)
- **Purpose**: List of 14 themed categories (e.g. "Food & Drinking", "Travel & Adventure") each with a count of scenes.
- **Layout**: Back button, title "Browse scenarios" (Noto Serif SC 600 26px), subtitle "N scenes across 14 themes" (13px `#9A9183`).
- **Components**: Rows, each a white card (border `#ECE5D8`, 15px radius, 13/15px padding): 42×42 icon badge (theme's Chinese character, `#BC4A3C` bg), name (15px 600) + Chinese name + pinyin + "N scenes" (12px `#A89F90`) on a second line, trailing `›` chevron. Hover: border → `#DCC9BE`, bg → `#FCFAF4`.

### 4. Scenarios (within a theme)
- **Purpose**: List of individual scenarios within a chosen theme, filterable by difficulty.
- **Layout**: Back button labeled "‹ Themes". Header: 50×50 badge + theme name / Chinese + pinyin. Difficulty filter segmented control (All/Easy/Medium/Hard).
- **Components**: List rows (white card, 13px radius): scenario name (15px 600) + trailing difficulty pill (Easy = green `#E9F1EC`/`#3E7B61`, Medium = amber `#F4EBD9`/`#9A7327`, Hard = red `#F6E5E1`/`#A8483B`, each with a small colored dot) + `›` chevron. Empty state: "No scenes at this level in this theme yet." (13px `#A89F90`, centered).

### 5. Choose practice mode
- **Purpose**: After a scene is picked (via Surprise, Browse, or Lesson), let the user choose the practice format.
- **Layout**: Back button (label is the theme name normally, or "Home" when arriving from Surprise). Header: 54×54 badge + eyebrow (theme name or "From your lesson") + scene title (Noto Serif SC 600 20px) + difficulty pill.
- **Components**: "How do you want to practice?" (Noto Serif SC 600 20px) + subtitle. Two large option cards (white, border `#ECE5D8`, 17px radius, 18px padding, icon 46×46 left):
  - **Speaking missions** — icon bg `#BC4A3C`, glyph "说". Description: "Goals to accomplish out loud — each with the question to ask to stay in control."
  - **Translation practice** — icon bg `#4E8C72`, glyph "译". Description: "English sentences you translate into Chinese and can use in the conversation."
  - Both trailing `›` chevron, hover lifts border color (red-tinted vs green-tinted per card).

### 6. Speaking missions — Practice stage
- **Purpose**: Shows 3–5 AI-generated goals for the scene; each has a suggested question to ask (to keep conversational control) and a "then say" sentence, revealed on demand.
- **Layout**: Back (label varies by entry point: "Options" from browse, "Lesson" from lesson flow, "Home" from surprise). Header with scene badge/name/difficulty/Chinese+pinyin. Loading state: spinner + "Planning your missions…" (pulsing). Error state: message + "↻ Try again" button.
- **Components** (per mission): numbered circle badge (28×28, outlined `#4E8C72`), goal text (16px 600 `#2A2622`), a tan "ask this" box (bg `#F4EEE0`, border `#E7DECB`) showing the English question and (once revealed) its Chinese + pinyin, a green "Then say" box (bg `#EDF2EE`, border `#D9E6DE`) with a small uppercase tag + the Chinese sentence + pinyin, and a "Show Chinese & pinyin / Hide translations" toggle link (red `#BC4A3C`, chevron flips ⌄/⌃).
  - Footer buttons: primary "I've finished — review →" (red), secondary text link "Generate new missions" (gray, no border).

### 7. Speaking missions — Review stage
- **Purpose**: User self-marks which goals they managed to say aloud.
- **Layout**: "How did it go?" heading + instruction. Card per mission (white, border `#ECE5D8`, 14px radius): numbered circle, goal text, two toggle buttons "✓ Did it" (green when selected: bg `#E9F1EC`, border `#CDE3D7`, text `#3E7B61`) / "Not yet" (red when selected: bg `#F6E5E1`, border `#ECD2CB`, text `#A8483B`); unselected state for both is a neutral outline (`#E2DBCC` border, `#8A8278` text).
  - Footer: primary "See your results" (red), secondary text link "Back to goals".

### 8. Speaking missions — Summary
- **Purpose**: Results recap.
- **Layout**: Big stat row "{succeeded} of {total} done" (Noto Serif SC 600 40px number in `#BC4A3C` + 16px "of N done" in gray). Headline (Noto Serif SC 600 19px) that varies by score: all done → "Every goal, out loud. Beautifully done."; ≥50% → "Solid work — a few to revisit next time."; 0 done → "No worries — come back and try these aloud."; otherwise → "Good start — keep chipping away at the rest."
  - List of missions with a check icon (green filled circle, ✓) for done items or a neutral dot for not-done, text dimmed (`#A89F90`) for not-done items.
  - Footer: primary "↻ New missions" (red), secondary text link "Back to home".

### 9. Translation practice
- **Purpose**: Same scene, different format — shows English sentences the learner translates aloud, checking against a reveal.
- **Layout**: Mirrors the missions screen but themed green (`#4E8C72`) instead of red. Loading: "Writing your sentences…". Error: "Couldn't generate sentences" + "↻ Try again" (green).
- **Components**: Intro tip box (green-tinted, "Try saying each one in Chinese, then reveal to check — and use them in your conversation."). Per-item: numbered circle (green outline), English sentence (16px 600), revealed Chinese (18px Noto Serif SC) + pinyin (italic 13px gray), "Show Chinese & pinyin / Hide translations" toggle (green text).
  - Footer: primary "↻ New sentences" (green), secondary text link "Back to home".

## Interactions & Behavior
- **Surprise me**: picks a random scenario (optionally filtered by the Home screen's difficulty selector: Any/Easy/Medium/Hard) from all themes, then routes to the **Choose practice mode** screen (not directly into missions). Back from that screen returns to Home (not to the theme list) since there's no theme context.
- **Browse flow**: Home → Categories (themes) → Scenarios (within theme, filterable by difficulty) → tapping a scenario routes to Choose practice mode → Back from there returns to the Scenarios list for that theme.
- **Lesson flow**: Home → Lesson form → "Build my missions" (only enabled in spirit when words or grammar entered) goes straight into Speaking missions/Practice (skips the mode chooser — lesson mode is missions-only in this prototype).
- **Reveal toggles**: independently reveal/hide the Chinese translation for each mission/sentence; state is per-item (object keyed by index), not global.
- **Mission stages**: linear Practice → Review → Summary, each with a "back" affordance (Review → back to goals; Summary has no back to Review, only regenerate or home).
- **Regenerate**: "Generate new missions" / "↻ New missions" / "↻ New sentences" re-requests content for the same scene, and the app tries to avoid repeating the same goals as last time (passes previously-seen goals to the generation prompt).
- **Streak/progress tracking**: incremented once per scene when the user commits to a practice mode (Speaking missions or Translation practice), not merely on scene selection. Persisted in localStorage per calendar day; streak resets if a day is skipped.
- **Difficulty**: three levels (Easy/Medium/Hard) affect the complexity of AI-generated content via prompt instructions; scenario data also carries a fixed difficulty tag used for browsing/filtering.
- **Content generation**: missions and translation sentences are produced by an LLM call (a `window.claude.complete` call in the prototype) using structured prompts; a hardcoded fallback dataset exists for a handful of scenarios in case generation fails or is unavailable. A production build should replace this with the app's real backend/LLM integration.
- **Loading/error states**: every generation screen has a spinner+label loading state and a retry-on-error state.

## State Management
Key state needed per session:
- Current screen/step (home, lesson-form, categories, scenarios-in-theme, choose-mode, missions, translate)
- Selected category index, selected scenario (English name, Chinese char/badge, difficulty), and where the user came from (browse / surprise / lesson) — controls back-button destination and label
- Difficulty selector state on Home (surprise filter) and Scenarios screen (browse filter) — independent from each other
- Lesson form inputs (words text, grammar text, lesson difficulty)
- Generated content: list of missions (en/zh/pinyin/qEn/qZh/qPinyin per item) or list of translation sentences (en/zh/pinyin), plus scenario's generated Chinese name/pinyin
- Loading/error flags per generation flow (missions vs. translations, kept separate)
- Per-item "revealed" state (map of index → bool) for translation toggles, reset when new content loads
- Mission-stage substate (practice/review/summary) and per-item review results (map of index → 'yes'/'no'/null)
- Daily progress: date string, count done today, current streak — persisted locally, keyed by day, with streak-reset logic if the previous day was skipped

## Design Tokens

**Colors**
- Background (app canvas): `#EFE9DC` (outer), `#F5F1E8` (screen)
- Card/surface white: `#FFFEFB`
- Card border (neutral): `#ECE5D8`, `#E2DBCC`, `#E7E0D3`
- Primary text: `#2A2622`
- Secondary text: `#8A8278`, `#9A9183`
- Tertiary/label text: `#AEA593`, `#A89F90`, `#B7AE9D`, `#CFC7B7`
- Brand red (primary action / speaking missions): `#BC4A3C`, hover `#A93D30`
- Red pill bg/border/text (streak, hard difficulty): `#F6E5E1` / `#ECD2CB` / `#A8483B`
- Green (translation practice / success): `#4E8C72`, hover `#437A63`
- Green pill bg/border/text (easy difficulty, "did it"): `#E9F1EC` / `#D2E4DA` or `#CDE3D7` / `#3E7B61`
- Amber pill bg/border/text (medium difficulty): `#F4EBD9` / `#E7D8BC` / `#9A7327`
- "Ask this" box: bg `#F4EEE0`, border `#E7DECB`
- "Then say" / translation box: bg `#EDF2EE`, border `#D9E6DE`

**Typography**
- Display/serif (Chinese-forward headings, big numbers, scene names): "Noto Serif SC", weights 400–700
- UI/body: "Hanken Grotesk", weights 400/500/600, italic 400 for pinyin
- Scale used: 11px (uppercase labels, letter-spacing .12–.2em), 12–13px (captions, pills, pinyin), 14–15px (body/buttons), 16–17px (mission text, primary buttons), 18–22px (scene titles), 26–27px (screen headlines), 34–40px (progress/summary big numbers)

**Radius**
- Small pills/tags: 999px (full pill)
- Buttons/cards: 12–18px depending on size
- Icon badges: 9–15px depending on size (scales with badge size)

**Shadows**
- Primary red button: `0 6px 18px rgba(188,74,60,.26)`
- Icon badges: `inset 0 0 0 1.2–1.5px rgba(255,255,255,.35–.4)` (subtle inner highlight)
- Selected segmented-control pill: `0 1px 3px rgba(0,0,0,.09)`

## Assets
No external image assets — all "icons" are single Chinese characters set in Noto Serif SC inside colored badges (e.g. 童, 说, 译, 课, and one character per theme category). Fonts loaded from Google Fonts: Hanken Grotesk, Noto Serif SC.

## Data
The prototype ships with a placeholder dataset of 14 themes and ~150 scenarios (English name + assigned difficulty e/m/h) — see `CATS` in the component source. Difficulty assignments are marked as placeholders in the source and should be reviewed/replaced with real content decisions. A small `FALLBACK` dataset provides canned missions/sentences for ~6 scenarios, used only if live generation fails.

## Files
- `Mission Planner.dc.html` — full interactive prototype (all 9 screens/states, in-file logic). Open directly in a browser to explore the flow live.
