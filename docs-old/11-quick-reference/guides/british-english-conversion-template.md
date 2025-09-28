# British English Conversion Template - HeartConnect Platform

## Overview
This document provides a comprehensive approach for converting American English to British English across the HeartConnect codebase while preserving technical functionality and maintaining consistency.

## Conversion Strategy

### Phase 1: Priority User-Facing Conversions
Focus on text that users directly see and interact with in the interface.

### Phase 2: Marketing & Communication Content
Update landing pages, email templates, and promotional content.

### Phase 3: Internal Documentation
Convert documentation, comments, and help text.

### Phase 4: Technical Terms (Cautious)
Carefully evaluate technical method names and API endpoints.

## British English Conversion Rules

### 1. Core Spelling Conversions

| American English | British English | Context |
|------------------|-----------------|---------|
| analyzed/analyzing/analyze | analysed/analysing/analyse | User-facing text only |
| personalized | personalised | All user-facing content |
| behavior/behavioral | behaviour/behavioural | UI descriptions, not technical terms |
| center | centre | UI text, not CSS properties |
| organize/organized | organise/organised | Action buttons, instructions |
| realize/realized | realise/realised | User content |
| recognize/recognized | recognise/recognised | User content |
| optimize/optimized | optimise/optimised | User descriptions |
| customize/customized | customise/customised | User interface text |
| utilize/utilized | utilise/utilised | User content |
| categorize/categorized | categorise/categorised | User interface |
| minimize/minimized | minimise/minimised | User instructions |
| maximize/maximized | maximise/maximised | User instructions |
| standardize/standardized | standardise/standardised | User content |
| visualize/visualized | visualise/visualised | User interface |
| summarize/summarized | summarise/summarised | User content |

### 2. Technical Preservation Rules

**DO NOT CHANGE:**
- CSS properties: `text-align: center`, `justify-center`
- JavaScript method names: `analyzeData()`, `personalizeContent()`
- API endpoint names: `/api/analyze`, `/personalized-recommendations`
- Database column names: `personalized_recommendations`, `behavioral_data`
- Class names and IDs: `.text-center`, `#analysis-center`
- Import/export statements
- Third-party library references
- Configuration keys
- Environment variables

**CHANGE ONLY:**
- User-visible strings in JSX/TSX components
- Email template content
- Landing page copy
- Component descriptions and tooltips
- Error messages shown to users
- Success messages and notifications
- Help text and instructions
- Marketing copy

## Implementation Guidelines

### Safe Conversion Areas
```typescript
// ✅ SAFE TO CONVERT - User-visible text
<p>Your data is being analyzed</p> → <p>Your data is being analysed</p>
<h2>Personalized Insights</h2> → <h2>Personalised Insights</h2>
placeholder="Enter your behavior" → placeholder="Enter your behaviour"

// ✅ SAFE TO CONVERT - Email templates
"Your personalized plan is ready" → "Your personalised plan is ready"

// ✅ SAFE TO CONVERT - Component descriptions
description: 'Behavioral analysis tools' → description: 'Behavioural analysis tools'
```

### Unsafe Conversion Areas
```typescript
// ❌ DO NOT CONVERT - Technical identifiers
const analyzeUserData = () => {} // Keep as is
personalizedRecommendations: boolean // Keep as is
.analyze-results { ... } // Keep as is
/api/personalized-content // Keep as is

// ❌ DO NOT CONVERT - CSS and styling
className="text-center" // Keep as is
style={{ textAlign: 'center' }} // Keep as is
```

## File-Specific Conversion Priority

### Priority 1: Critical User-Facing Files
1. `/src/pages/AnalysisHub.tsx` - Main analysis interface
2. `/src/components/landing/*.tsx` - Landing pages
3. `/src/components/assessment/*.tsx` - Assessment components  
4. `/supabase/functions/send-contact-email/index.ts` - Email templates
5. `/src/components/couples/*.tsx` - Couples interface
6. `/src/components/worksheets/*.tsx` - Interactive worksheets

### Priority 2: Secondary User Interface
7. `/src/components/personality/*.tsx` - Personality displays
8. `/src/components/progress/*.tsx` - Progress tracking
9. `/src/components/ai/*.tsx` - AI interaction components
10. `/src/components/profile/*.tsx` - Profile management

### Priority 3: Marketing & Communication
11. `/src/components/About.tsx` - About page
12. `/src/components/Contact.tsx` - Contact forms
13. `/src/components/Resources.tsx` - Resource pages
14. `/src/components/legal/*.tsx` - Legal pages

## Systematic Replacement Process

### Step 1: Search and Replace Commands
```bash
# Find all instances for review
grep -r "analyzed\|analyzing\|analyze" src/ --include="*.tsx" --include="*.ts"
grep -r "personalized" src/ --include="*.tsx" --include="*.ts"
grep -r "behavioral\|behavior" src/ --include="*.tsx" --include="*.ts"

# Targeted replacements in user-facing strings only
# Use careful find-and-replace with context review
```

### Step 2: Component-by-Component Review
1. Open each priority file
2. Search for American spellings
3. Evaluate context (user-facing vs technical)
4. Apply replacements only to user-visible content
5. Test functionality after changes

### Step 3: Validation Checklist
- [ ] All user-facing text converted
- [ ] Technical functionality preserved
- [ ] No broken imports or references
- [ ] CSS classes and IDs unchanged
- [ ] API endpoints functional
- [ ] Database queries working
- [ ] Build process successful
- [ ] Tests passing

## Quality Assurance

### Testing After Conversions
1. Run build: `npm run build`
2. Run tests: `npm run test`
3. Check TypeScript: `npm run typecheck`
4. Manual UI testing of converted components
5. Verify API functionality
6. Test email template generation

### Rollback Plan
- Keep original files backed up
- Use version control commits for each file
- Document all changes made
- Have rollback scripts ready

## Automation Script Template

```typescript
// british-english-converter.ts
interface ConversionRule {
  american: string;
  british: string;
  context: 'user-facing' | 'all' | 'exclude-technical';
  fileTypes: string[];
}

const conversionRules: ConversionRule[] = [
  {
    american: 'being analyzed',
    british: 'being analysed',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts']
  },
  {
    american: 'personalized',
    british: 'personalised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html']
  }
  // ... more rules
];

// Implementation would check context and apply rules safely
```

## Maintenance Guidelines

### For Future Development
1. Use British spellings in all new user-facing content
2. Add linting rules to catch American spellings in UI text
3. Update style guide to specify British English
4. Train team on spelling conventions
5. Review pull requests for consistency

### Documentation Updates
1. Update all documentation to British spellings
2. Create team guidelines for British English usage
3. Update component libraries and design system
4. Establish review processes for new content

## Progress Tracking

### Completed Conversions
- [ ] AnalysisHub.tsx user interface text
- [ ] Email templates in send-contact-email function
- [ ] Landing page marketing content
- [ ] Assessment component descriptions
- [ ] Couples dashboard interface

### In Progress
- [ ] Worksheet components
- [ ] Profile management interfaces
- [ ] AI interaction components

### Pending
- [ ] Documentation files
- [ ] Help system content
- [ ] Error message standardisation

## Notes
- This conversion focuses on user experience consistency
- Technical architecture remains unchanged
- All functionality is preserved
- British English enhances professional presentation for UK/international users

Last Updated: September 1, 2025