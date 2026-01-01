# Comprehensive QA Test Plan - Trish Dating App

## Test Environment Setup
- [ ] Uninstall existing app completely
- [ ] Build fresh APK from scratch
- [ ] Install on emulator
- [ ] Verify backend server is running
- [ ] Verify database is accessible

## Authentication & Onboarding Flow
- [ ] Auth Landing Screen - UI renders correctly
- [ ] Auth Landing Screen - Email button works
- [ ] Auth Landing Screen - Phone button works
- [ ] Auth Landing Screen - Social login buttons (Google/Apple) visible
- [ ] Email Signup - Form validation works
- [ ] Email Signup - Password requirements enforced
- [ ] Email Signup - Successfully create account
- [ ] Email Login - Valid credentials work
- [ ] Email Login - Invalid credentials show error
- [ ] Phone Signup - OTP flow works
- [ ] Phone Login - OTP flow works
- [ ] Onboarding Step 1 (Account) - Name, age, email fields work
- [ ] Onboarding Step 1 (Account) - Validation works
- [ ] Onboarding Step 2 (Location) - Location picker works
- [ ] Onboarding Step 2 (Location) - Can proceed to next step
- [ ] Onboarding Step 3 (Photos) - Can select photos
- [ ] Onboarding Step 3 (Photos) - Requires exactly 6 photos
- [ ] Onboarding Step 3 (Photos) - Can reorder photos
- [ ] Onboarding Step 3 (Photos) - Can delete photos
- [ ] Onboarding Step 4 (Preferences) - Age range selection works
- [ ] Onboarding Step 4 (Preferences) - Distance selection works
- [ ] Onboarding Step 4 (Preferences) - Gender preference works
- [ ] Onboarding Step 5 (Bio) - Bio input works
- [ ] Onboarding Step 5 (Bio) - Character limit enforced
- [ ] Onboarding Step 6 (Interests) - Interest selection works
- [ ] Onboarding Step 6 (Interests) - Can select multiple interests
- [ ] Onboarding Step 7 (Prompts) - Can select prompts
- [ ] Onboarding Step 7 (Prompts) - Requires exactly 4 prompts
- [ ] Onboarding Step 7 (Prompts) - Can answer prompts
- [ ] Onboarding Completion - Redirects to main app
- [ ] Onboarding Completion - Profile data saved correctly

## Discovery Feed (Main Tab)
- [ ] Profile cards load correctly
- [ ] Profile images display correctly
- [ ] Profile prompts display correctly
- [ ] Profile bio displays correctly
- [ ] Profile vitals display correctly
- [ ] Filter bar (Age, Height, Dating Intentions) visible
- [ ] Filter bar - Age filter works
- [ ] Filter bar - Height filter works
- [ ] Filter bar - Dating Intentions filter works
- [ ] Swipe left (Pass) - Works correctly
- [ ] Swipe right (Like) - Works correctly
- [ ] Like button - Works correctly
- [ ] Pass button - Works correctly
- [ ] Gift button (action bar) - Opens gift sheet
- [ ] Gift button (on cards) - Opens gift sheet
- [ ] Profile menu (3 dots) - Opens menu
- [ ] Profile menu - Report option works
- [ ] Profile menu - Block option works
- [ ] End of feed message - Shows when no more profiles
- [ ] Retry button - Works when error occurs
- [ ] Card scrolling - Smooth and responsive
- [ ] Photo cards - Images load correctly
- [ ] Prompt cards - Text displays correctly
- [ ] Bio card - Text displays correctly
- [ ] Vitals card - Horizontal scroll works
- [ ] Vitals card - All vitals display correctly

## Gift Functionality
- [ ] Gift bottom sheet - Opens correctly
- [ ] Gift bottom sheet - Shows wallet balance
- [ ] Gift catalog - Loads gifts from API
- [ ] Gift catalog - Displays all 6 gifts
- [ ] Gift catalog - Gift images load correctly
- [ ] Gift catalog - Gift names display correctly
- [ ] Gift catalog - Gift prices display correctly
- [ ] Gift selection - Can select a gift
- [ ] Gift selection - Selected gift highlighted
- [ ] Gift note - Can add optional note
- [ ] Gift note - Character limit (200) enforced
- [ ] Send gift button - Enabled when gift selected
- [ ] Send gift button - Disabled when insufficient balance
- [ ] Send gift - Successfully sends gift
- [ ] Send gift - Balance deducted correctly
- [ ] Send gift - Success message shown
- [ ] Send gift - Error handling works
- [ ] Gift history (Sent tab) - Shows sent gifts
- [ ] Gift history (Received tab) - Shows received gifts
- [ ] Gift history - Gift details display correctly
- [ ] Gift history - Status badges display correctly
- [ ] Gift history - Pagination works
- [ ] Gift history - Empty states display correctly

## Connections/Matches Tab
- [ ] Matches list - Loads correctly
- [ ] Matches list - Shows matched users
- [ ] Matches list - User avatars display
- [ ] Matches list - User names display
- [ ] Matches list - Match date displays
- [ ] Match card - Tap opens conversation
- [ ] Empty state - Shows when no matches
- [ ] Refresh - Pull to refresh works

## Wallet Tab
- [ ] Wallet balance - Displays correctly
- [ ] Transaction history - Loads correctly
- [ ] Transaction history - Shows credits/debits
- [ ] Transaction history - Dates display correctly
- [ ] Add funds - Modal opens
- [ ] Add funds - Amount input works
- [ ] Add funds - Quick add buttons work
- [ ] Add funds - Successfully adds funds
- [ ] Add funds - Balance updates correctly
- [ ] Add funds - Error handling works
- [ ] Received gifts section - Shows received gifts
- [ ] Received gifts - Can accept gift
- [ ] Received gifts - Can decline gift
- [ ] Empty states - Display correctly

## Profile Tab (Profile Hub)
- [ ] Profile header - Avatar displays
- [ ] Profile header - Name displays
- [ ] Profile header - Completion percentage displays
- [ ] Profile header - Subscription badge displays
- [ ] View Profile button - Navigates correctly
- [ ] Edit Profile button - Navigates correctly
- [ ] Completion callout - Shows when < 80%
- [ ] Profile section - All rows visible
- [ ] Profile section - Navigation works
- [ ] Dating section - All rows visible
- [ ] Dating section - Navigation works
- [ ] Gifting section - All rows visible
- [ ] Gifting section - Navigation works
- [ ] Account & Support section - All rows visible
- [ ] Account & Support section - Navigation works

## Profile Preview Screen
- [ ] Profile preview - Loads correctly
- [ ] Profile preview - Shows own profile
- [ ] Profile preview - All cards display
- [ ] Profile preview - Read-only view
- [ ] Back button - Works correctly

## Profile Editor Screen
- [ ] Profile editor - Loads correctly
- [ ] Photo manager - Can add photos
- [ ] Photo manager - Can delete photos
- [ ] Photo manager - Can reorder photos
- [ ] Photo manager - Can toggle visibility
- [ ] Prompt manager - Can add prompts
- [ ] Prompt manager - Can edit prompts
- [ ] Prompt manager - Can delete prompts
- [ ] Save button - Saves changes
- [ ] Save button - Updates profile completion
- [ ] Back button - Works correctly

## Settings Screen
- [ ] Settings - Loads correctly
- [ ] Pause discovery toggle - Works
- [ ] Pause discovery - API call succeeds
- [ ] Subscription row - Navigates correctly
- [ ] Delete account - Confirmation dialog works
- [ ] Delete account - API call works
- [ ] Back button - Works correctly

## Preferences Screen
- [ ] Preferences - Loads correctly
- [ ] Member preferences - All toggles work
- [ ] Member preferences - Save works
- [ ] Subscriber preferences - Locked for free users
- [ ] Subscriber preferences - Upgrade prompt shows
- [ ] Back button - Works correctly

## Notifications Screen
- [ ] Notifications - Loads correctly
- [ ] All toggles - Work correctly
- [ ] Save button - Saves preferences
- [ ] Back button - Works correctly

## Account & Privacy Screen
- [ ] Account & Privacy - Loads correctly
- [ ] Privacy toggles - Work correctly
- [ ] Change password - Form validation works
- [ ] Change password - Successfully changes
- [ ] Change email - Form validation works
- [ ] Change email - Successfully changes
- [ ] Deactivate account - Confirmation works
- [ ] Back button - Works correctly

## Blocked Users Screen
- [ ] Blocked users - Loads correctly
- [ ] Blocked users list - Displays correctly
- [ ] Unblock button - Works correctly
- [ ] Unblock - Confirmation dialog works
- [ ] Empty state - Shows when no blocked users
- [ ] Back button - Works correctly

## Gift History Screen
- [ ] Gift history - Loads correctly
- [ ] Sent tab - Shows sent gifts
- [ ] Received tab - Shows received gifts
- [ ] Gift cards - Display correctly
- [ ] Gift images - Load correctly
- [ ] Status badges - Display correctly
- [ ] Pagination - Works correctly
- [ ] Empty states - Display correctly
- [ ] Back button - Works correctly

## Gifting Preferences Screen
- [ ] Gifting preferences - Loads correctly
- [ ] All toggles - Work correctly
- [ ] Save button - Saves preferences
- [ ] Back button - Works correctly

## Shipping & Delivery Screen
- [ ] Shipping - Loads correctly
- [ ] Form fields - All work correctly
- [ ] Form validation - Works correctly
- [ ] Save button - Saves address
- [ ] Back button - Works correctly

## Gift Privacy Screen
- [ ] Gift privacy - Loads correctly
- [ ] All toggles - Work correctly
- [ ] Save button - Saves preferences
- [ ] Back button - Works correctly

## Help & Support Screen
- [ ] Help & Support - Loads correctly
- [ ] FAQ - Expands/collapses work
- [ ] Contact form - Works correctly
- [ ] Contact form - Validation works
- [ ] Contact form - Submit works
- [ ] Links - Open correctly
- [ ] Back button - Works correctly

## Navigation & Deep Linking
- [ ] Tab navigation - All tabs work
- [ ] Back navigation - Works from all screens
- [ ] Deep links - Profile editor anchors work
- [ ] Deep links - Settings anchors work
- [ ] Navigation - No crashes on rapid navigation

## Error Handling & Edge Cases
- [ ] Network errors - Display user-friendly messages
- [ ] API errors - Display correctly
- [ ] Empty states - All display correctly
- [ ] Loading states - All display correctly
- [ ] Retry buttons - Work correctly
- [ ] Form validation - All work correctly
- [ ] Image loading errors - Placeholders show
- [ ] Authentication errors - Redirect to login
- [ ] Token expiration - Handles correctly

## Performance & UX
- [ ] App startup - Fast and smooth
- [ ] Screen transitions - Smooth
- [ ] Image loading - Fast and efficient
- [ ] Scroll performance - Smooth
- [ ] Button responsiveness - Immediate feedback
- [ ] No crashes - App stable
- [ ] Memory usage - Reasonable
- [ ] Battery usage - Reasonable

## Visual & Design
- [ ] Brand colors - Consistent throughout
- [ ] Typography - Consistent and readable
- [ ] Spacing - Consistent margins/padding
- [ ] Button sizes - Appropriate touch targets
- [ ] Icons - Display correctly
- [ ] Images - Display correctly
- [ ] Cards - Proper borders and shadows
- [ ] Layout - No overflow issues
- [ ] Responsive - Works on different screen sizes

