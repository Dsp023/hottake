# Contributing to HotTake

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

```bash
git clone <repo-url>
cd newsletter-gen
npm install
cp .env.example .env.local   # Add your API keys
npm run dev
```

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `dev` | Active development |
| `feature/*` | New features |
| `fix/*` | Bug fixes |

## How to Contribute

### 1. Find or Create an Issue

- Check existing issues before creating a new one
- Use labels: `bug`, `feature`, `docs`, `enhancement`

### 2. Fork & Branch

```bash
git checkout -b feature/your-feature-name
```

### 3. Code Standards

- **TypeScript** for all new files
- **CSS variables** for colors — never hardcode hex values
- **Self-documenting** code — minimal comments, clear naming
- Test your changes in both **dark and light** themes

### 4. Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add multi-language support
fix: resolve light theme text visibility
docs: update README with new providers
refactor: extract prompt builder into utility
```

### 5. Pull Request

- Fill out the PR template
- Link related issues
- Include screenshots for UI changes
- Ensure `npm run build` passes

## Adding a New AI Provider

1. Add provider config to `src/utils/providers.ts`
2. Add SDK handling in `src/utils/ai-provider.js` (if new SDK type)
3. Add server-side meta in `src/app/api/generate/route.js`
4. Test with the "Test Connection" button on `/settings`

## Reporting Bugs

Include:
- Steps to reproduce
- Expected vs actual behavior
- Browser and OS
- Screenshots if UI-related

## Code of Conduct

Be respectful, inclusive, and constructive. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).
