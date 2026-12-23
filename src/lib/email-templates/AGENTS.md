# Email rendering

- Render static email templates with React's server renderer and individual React Email element packages, never the umbrella or render packages, because those pull in unsupported vulnerable DOM utilities.
- Keep plain-text conversion on parse5 with iterative traversal and preserve action URLs, verification codes and skipped preview text, because text-only recipients need the same account actions.
