# Utbildningssajt Östersund Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** En statisk sajt för AI-utbildningen i Östersund 7 december 2026, byggd på Vaggaryd-sajten.

**Architecture:** Kopia av VidarRu/Vaggaryd (index.html, assets/css/style.css, assets/js/main.js, assets/img, material). Lösenordsspärren tas bort; innehållet byts enligt specen.

**Tech Stack:** Ren HTML/CSS/JS, inga beroenden. Kontroll med Playwright (förinstallerat Chromium).

**Spec:** `docs/superpowers/specs/2026-12-06-ostersund-utbildningssajt-design.md`

## Global Constraints
- Inget lösenord, ingen startsida med musik/laddning.
- Inget om Ebba Busch på sajten.
- Svenska, samma ton och komponenter som Vaggaryd.
- Alla länkar och filer från Vaggaryd får återanvändas, utom Vaggeryd-presentationen.

## Review Focus
- Sidan laddas utan JS-fel och allt innehåll syns direkt (ingen kvarglömd `html:not(.unlocked)`-döljning).
- Alla lokala länkar (material/, assets/) pekar på filer som finns.
- Alla interna ankare (#id) i meny, innehållsförteckning och sidfot finns.
- Bockarna: 5 workshops, medaljen visas vid 5/5.
- Mobil bredd (390 px): ingen horisontell scroll, bokhyllan får plats.

---

### Task 1: Kopiera grunden och ta bort lösenordsspärren
**Files:** Create `index.html`, `assets/**`, `material/**` (från Vaggaryd); Modify `assets/js/main.js` (ta bort gate-, musik- och lås-koden, kör `startReveals()` direkt), `assets/css/style.css` (ta bort `.gate*`-regler och `html:not(.unlocked)`-döljningen, lägg till `--c-ws5` och `--c-bonus` i ljust/mörkt tema samt `data-part`-regler för `ws5`, `mod`, `bonus`).
- [ ] Kopiera filerna, utan `assets/audio/` och Vaggeryd-presentationen.
- [ ] Lägg till `material/mall-tipspromenad.pptx` (från uppladdningen).
- [ ] Commit.

### Task 2: Nytt innehåll i index.html
**Files:** Modify `index.html`.
Delar och id:n: `om`, `ws1` Bokjakten, `ws2` Hallucinationsjakten, `ws3` Bias och bildskapande, `ws4` Inställsamhet, `ws5` Tipspromenaden, `modeller`, `bonus` (med `bonus-klass`, `bonus-notebook`), `resurser`. Workshop-övningarna har `data-task`.
- [ ] Skriv delarna enligt specen; medaljtexten säger fem workshops.
- [ ] Commit.

### Task 3: Kontroll
**Files:** Test `scripts/check.mjs` (Playwright).
- [ ] Skriptet öppnar `index.html`, samlar konsolfel, kontrollerar att alla `href`/`src` till lokala filer finns och att alla `#ankare` finns, bockar alla fem och kontrollerar att medaljknappen visas, samt kontrollerar `scrollWidth <= innerWidth` vid 390 px.
- [ ] Kör: `node scripts/check.mjs` → förväntat "OK", inga fel.
- [ ] Skärmbilder på dator och mobil att titta på.
- [ ] Commit och push.
