# Profile Requirements Update
**Date:** December 31, 2025

---

## Changes Made

### 1. Minimum Profile Completion Requirements ✅

**Updated Requirements:**
- **Images:** Minimum 6 images required (changed from 1)
- **Prompts:** Minimum 4 prompts required (new requirement)

**Files Modified:**
- `backend/src/services/onboardingService.ts`
  - Updated `validateOnboardingData` to require 6 images minimum
  - Added `OnboardingStep7Data` interface for prompts
  - Added validation for 4 prompts minimum
  - Updated `completeOnboarding` to accept and save prompts

- `backend/src/routes/onboarding.ts`
  - Updated `validateStep3` to require exactly 6 images (min: 6, max: 6)
  - Added `validateStep7` for prompts validation (min: 4, max: 6)
  - Updated route to accept and process prompts
  - Added prompts to onboarding completion flow

**Validation Logic:**
```typescript
// Step 3 validation
if (!step3.images || step3.images.length < 6) {
  errors.push('At least 6 photos are required for a complete profile');
}

// Step 7 validation (prompts)
if (!step7 || !step7.prompts || step7.prompts.length < 4) {
  errors.push('At least 4 prompts are required for a complete profile');
}
```

### 2. Horizontal Vitals/About Section ✅

**Updated Component:**
- `frontend/components/VitalsCard.tsx`

**Changes:**
- Changed from vertical stacked layout to horizontal wrap layout
- Vitals items now display in a row with wrapping (like Hinge)
- Icons and values displayed side-by-side horizontally
- Maintains white circle heart/gift icons in bottom-right

**Layout:**
- `flexDirection: 'row'` with `flexWrap: 'wrap'`
- Items wrap to next line when needed
- Gap of 16px between items
- Each item: icon + value in horizontal row

---

## API Changes

### Onboarding Endpoint

**New Required Field:**
```json
{
  "prompts": [
    {
      "promptId": "string",
      "promptText": "string",
      "answer": "string",
      "displayOrder": 0
    }
    // ... minimum 4 prompts
  ]
}
```

**Updated Validation:**
- `images`: Must be exactly 6 URLs
- `prompts`: Must be 4-6 prompt objects

---

## Frontend Impact

### Onboarding Flow
- Frontend will need to collect 6 images (instead of 1)
- Frontend will need to collect 4 prompts (new step)
- Validation errors will show if requirements not met

### Profile Display
- Vitals/about section now displays horizontally
- Matches Hinge-style layout exactly
- Icons and values wrap naturally

---

## Testing Notes

1. **Profile Completion:**
   - Test with < 6 images → should fail validation
   - Test with < 4 prompts → should fail validation
   - Test with exactly 6 images and 4 prompts → should succeed

2. **Vitals Display:**
   - Verify vitals display horizontally
   - Verify wrapping works on smaller screens
   - Verify icons and values align correctly

---

**Status:** ✅ **Complete** - Requirements updated and vitals section redesigned

