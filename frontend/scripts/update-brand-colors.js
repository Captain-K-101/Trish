// Script to update brand colors across all files
// Run with: node scripts/update-brand-colors.js

const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'app/auth/email.tsx',
  'app/auth/phone-signup.tsx',
  'app/auth/phone-signup-otp.tsx',
  'app/auth/phone-login.tsx',
  'app/auth/phone-login-otp.tsx',
  'app/auth/forgot-password.tsx',
  'app/auth/reset-password.tsx',
  'app/onboarding/step1-account.tsx',
  'app/onboarding/step2-location.tsx',
  'app/onboarding/step3-photos.tsx',
  'app/onboarding/step4-preferences.tsx',
  'app/onboarding/step5-bio.tsx',
  'app/onboarding/step6-interests.tsx',
  'app/(tabs)/connections.tsx',
  'app/(tabs)/profile.tsx',
  'app/(tabs)/wallet.tsx',
  'app/chat/[conversationId].tsx',
  'components/ActionBar.tsx',
];

const replacements = [
  { from: /colors=\{['"]\[#E94E87,\s*#8B5CF6\]/g, to: 'colors={Gradients.primary' },
  { from: /colors=\{['"]\[#8B5CF6,\s*#E94E87\]/g, to: 'colors={Gradients.primary' },
  { from: /#E94E87/g, to: 'BrandColors.primary' },
  { from: /#8B5CF6/g, to: 'BrandColors.accent' },
  { from: /fontFamily:\s*['"]Inter_/g, to: (match) => {
    if (match.includes('700Bold')) return 'fontFamily: Typography.display';
    if (match.includes('600SemiBold')) return 'fontFamily: Typography.bodyBold';
    if (match.includes('500Medium')) return 'fontFamily: Typography.bodyMedium';
    return 'fontFamily: Typography.body';
  }},
];

filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    // Add imports if needed
    if (!content.includes('BrandColors') && (content.includes('#E94E87') || content.includes('#8B5CF6'))) {
      const importMatch = content.match(/^import.*from ['"]/m);
      if (importMatch) {
        const importIndex = content.indexOf(importMatch[0]);
        const nextLineIndex = content.indexOf('\n', importIndex);
        content = content.slice(0, nextLineIndex) + 
          "\nimport { BrandColors, Gradients, Typography } from '../constants/theme';" +
          content.slice(nextLineIndex);
        updated = true;
      }
    }
    
    replacements.forEach(({ from, to }) => {
      if (typeof to === 'function') {
        content = content.replace(from, to);
      } else {
        content = content.replace(from, to);
      }
      if (content !== fs.readFileSync(filePath, 'utf8')) updated = true;
    });
    
    if (updated) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated: ${file}`);
    }
  }
});

console.log('Brand color update complete!');

