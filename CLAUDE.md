# Albaraka Supplies LLC — Debugging Methodology

## Core Rules

1. **Always read the Sentry stack trace first.** Before touching any code, open the Sentry issue, read the full stack trace from top (throw site) to bottom (entry point), and identify the exact file, line, and function where the error originated.
2. **Never guess runtime errors.** If there is no Sentry event, no server log, and no reproducible test case, do not speculate about the root cause. Ask for the actual error log.
3. **Reproduce before you fix.** Write a failing test or curl command that triggers the error before changing production code.
4. **One fix per stack frame.** Fix the root cause identified in the stack trace, not a symptom in a different layer.

## Sentry Workflow

```
1. Copy the Sentry issue URL or paste the raw stack trace
2. Run: node scripts/analyze-sentry.js <stack-trace-file>
3. Read the annotated output — it pinpoints the throw site and relevant frames
4. Open the flagged file at the flagged line
5. Write a regression test
6. Apply the minimal fix
7. Verify the Sentry issue resolves (no new events after deploy)
```

## What NOT to Do

- Do not add try/catch around the symptom without understanding the cause.
- Do not bump a dependency version as the first response to a crash.
- Do not disable Sentry error reporting to "reduce noise".
- Do not mark an issue as resolved in Sentry before the fix is deployed and verified.
