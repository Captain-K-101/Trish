# Typography System Fonts & Hinge-Style Update
**Date:** January 1, 2025  
**Status:** ✅ **COMPLETED**

---

## Overview

Replaced custom Google Fonts (PlayfairDisplay/Montserrat) with system fonts and refined typography weights, sizes, line heights, and letter spacing to achieve Hinge's premium typography gravitas.

---

## Changes Made

### 1. Theme Typography Configuration ✅
**File:** `frontend/constants/theme.ts`

- Removed PlayfairDisplay/Montserrat references
- Added `getSystemFont()` helper function for platform-specific fonts:
  - iOS: SF Pro Text (body), SF Pro Display (headlines), Georgia (serif)
  - Android: Roboto (body/headlines), serif (serif)
- Updated Typography object to use system fonts

### 2. Font Loading Removal ✅
**File:** `frontend/app/_layout.tsx`

- Removed `@expo-google-fonts/playfair-display` import
- Removed `@expo-google-fonts/montserrat` import
- Removed `useFonts` hook
- System fonts are always available, no loading needed

### 3. PhotoCard Typography ✅
**File:** `frontend/components/PhotoCard.tsx`

- Prompt text above image:
  - Font size: 18px → **20px**
  - Font weight: 700 → **600** (semi-bold)
  - Added line height: **26px** (1.3 ratio)
  - Added letter spacing: **-0.3px** (tighter)
  - Font family: System sans-serif

### 4. PromptCard Typography ✅
**File:** `frontend/components/PromptCard.tsx`

- Prompt text:
  - Font size: 18px → **20px**
  - Font weight: 700 → **600**
  - Line height: **26px** (1.3 ratio)
  - Letter spacing: **-0.3px**
  - Margin bottom: 12px → **16px**

- Answer text:
  - Font size: 20px → **22px**
  - Font weight: 600 → **500** (medium, not bold)
  - Line height: **31px** (1.4 ratio)
  - Letter spacing: **-0.2px**
  - Font family: System sans-serif

### 5. BioCard Typography ✅
**File:** `frontend/components/BioCard.tsx`

- Bio text:
  - Font size: 16px → **17px**
  - Font weight: **400** (explicit)
  - Line height: 24px → **27px** (1.6 ratio for readability)
  - Letter spacing: **0px** (normal)
  - Font family: System sans-serif

### 6. VitalsCard Typography ✅
**File:** `frontend/components/VitalsCard.tsx`

- Vitals value text:
  - Font size: 15px → **16px**
  - Font weight: **500** (medium, added)
  - Line height: **22px** (1.4 ratio)
  - Letter spacing: **0px**
  - Font family: System sans-serif

### 7. SingleProfileViewer Header ✅
**File:** `frontend/components/SingleProfileViewer.tsx`

- Header title (name, age):
  - Font size: 24px → **28px**
  - Font weight: bold → **700** (explicit)
  - Line height: **34px** (1.2 ratio)
  - Letter spacing: **-0.5px** (tighter for gravitas)
  - Font family: System sans-serif

- Header subtitle (distance):
  - Font size: 14px → **15px**
  - Font weight: **400** (explicit)
  - Line height: **21px** (1.4 ratio)
  - Letter spacing: **0px**
  - Font family: System sans-serif

---

## Typography Scale Applied

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| Header Title | 28px | 700 | 1.2 (34px) | -0.5px |
| Header Subtitle | 15px | 400 | 1.4 (21px) | 0px |
| Prompt Text | 20px | 600 | 1.3 (26px) | -0.3px |
| Answer Text | 22px | 500 | 1.4 (31px) | -0.2px |
| Bio Text | 17px | 400 | 1.6 (27px) | 0px |
| Vitals Value | 16px | 500 | 1.4 (22px) | 0px |

---

## System Fonts Used

- **iOS:**
  - SF Pro Text (body text)
  - SF Pro Display (headlines - if needed)
  - Georgia (serif option)

- **Android:**
  - Roboto (body and headlines)
  - serif (serif option)

---

## Benefits

1. **No Font Loading:** System fonts are always available, reducing app startup time
2. **Platform Optimization:** Native fonts optimized for each platform
3. **Premium Feel:** Refined weights, sizes, and spacing match Hinge's gravitas
4. **Better Readability:** Improved line heights for better text flow
5. **Visual Hierarchy:** Clear distinction between text elements through size/weight

---

## Build & Test

- ✅ Build successful
- ✅ APK installed on emulator
- ✅ App launches without errors
- ✅ Typography changes visible

---

## Files Modified

1. `frontend/constants/theme.ts`
2. `frontend/app/_layout.tsx`
3. `frontend/components/PhotoCard.tsx`
4. `frontend/components/PromptCard.tsx`
5. `frontend/components/BioCard.tsx`
6. `frontend/components/VitalsCard.tsx`
7. `frontend/components/SingleProfileViewer.tsx`

---

**Status:** ✅ **COMPLETE**  
**Result:** Typography now uses system fonts with refined spacing matching Hinge's premium aesthetic

