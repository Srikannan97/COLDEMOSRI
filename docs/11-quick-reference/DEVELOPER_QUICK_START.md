# HeartConnect Developer Quick Start Guide

**🚀 Get up to speed with HeartConnect development in minutes**

## 📋 Essential Links

| Resource | Location | Purpose |
|----------|----------|---------|
| **Production Site** | https://connect.poojabharat.com | Live application |
| **Getting Started** | [/docs/03-development/getting-started.md](../03-development/getting-started.md) | Development setup |
| **Environment Setup** | [/docs/03-development/ENVIRONMENT_SETUP_GUIDE.md](../03-development/ENVIRONMENT_SETUP_GUIDE.md) | Complete environment configuration |
| **Database Schema** | [/docs/04-database/current-schema.md](../04-database/current-schema.md) | 70+ table schema |
| **Testing Guide** | [/docs/05-testing/README.md](../05-testing/README.md) | Testing framework |

## ⚡ Quick Commands

### Development
```bash
npm install                    # Install dependencies
npm run dev                   # Start development server
npm run build                 # Build for production
npm run preview               # Preview production build
```

### Testing
```bash
npm test                      # Run all Jest tests
npm run test:unit            # Unit tests only
npm run test:integration     # Integration tests
npx playwright test          # E2E tests
```

### Database
```bash
npx supabase start           # Start local Supabase
npx supabase db reset        # Reset local database
npx supabase gen types       # Generate TypeScript types
```

## 🏗️ Project Structure

```
src/
├── components/              # React components
├── pages/                  # Route pages
├── lib/                    # Utilities and helpers
├── hooks/                  # Custom React hooks
├── types/                  # TypeScript definitions
└── styles/                 # Styling files
```

## 🎯 Key Features

- **Matchmaking System**: Privacy-first anonymous compatibility
- **AI Integration**: OpenAI + Claude + ML pipeline
- **Real-time Messaging**: WebSocket-based communication
- **Comprehensive Testing**: 94.6% success rate with automated CI/CD
- **Security**: Bank-level encryption + GDPR compliance
- **Database**: 70+ tables with Row Level Security (RLS)

## 🔧 Common Tasks

### Adding New Component
1. Create component in `/src/components/`
2. Add TypeScript interfaces
3. Write unit tests
4. Update documentation

### Database Changes
1. Create migration in Supabase
2. Update TypeScript types
3. Update schema documentation
4. Test migrations

### Adding Tests
1. Create test files with `.test.ts` extension
2. Follow existing patterns in `/tests/`
3. Ensure 90%+ coverage
4. Run tests before committing

## 🚨 Important Notes

- **Never commit secrets** - Use environment variables
- **Test everything** - 90%+ coverage required
- **Security first** - All data encrypted at rest and in transit
- **Privacy by design** - Anonymous by default
- **Documentation** - Update docs with code changes

## 🔗 Need Help?

- [Team Onboarding Playbook](./guides/TEAM_ONBOARDING_PLAYBOOK.md)
- [Testing Quick Reference](./guides/TESTING_QUICK_REFERENCE_CARDS.md)
- [Development Documentation](../03-development/)
- [Architecture Documentation](../02-design-architecture/)

---
**Last Updated**: September 2, 2025  
**Status**: Active Quick Reference