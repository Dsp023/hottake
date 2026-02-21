# Security Policy

## API Key Storage

HotTake stores API keys in the browser's **localStorage**. Keys are:

- ✅ Sent directly to provider APIs (Gemini, OpenAI, Anthropic, etc.)
- ✅ Never transmitted to HotTake servers
- ✅ Never logged or persisted server-side
- ⚠️ Visible in browser DevTools → Application → Local Storage

**Recommendation:** Use API keys with restricted permissions and usage limits.

## Supported Versions

| Version | Supported |
|---------|-----------|
| 0.4.x | ✅ |
| < 0.4 | ❌ |

## Reporting Vulnerabilities

If you discover a security vulnerability, please:

1. **Do NOT** open a public issue
2. Email: [security@hottake.dev](mailto:security@hottake.dev)
3. Include: description, reproduction steps, and potential impact

We will respond within 48 hours and provide a fix timeline.

## Best Practices for Users

- Rotate API keys regularly
- Set usage limits on your provider dashboard
- Don't share your browser profile with untrusted users
- Clear localStorage when using shared computers
