# Accessibility & Modern Web UI Checklist (High-Impact Subset)

- **Landmarks & Headings**: Exactly one `<h1>` per view; semantic `<main>`, `<nav>`, `<aside>`, `<footer>`.
- **Interactive Controls**: Native `<button type="button">` for actions, `<a href>` for navigation; visible `:focus-visible`.
- **Forms**: Explicit `<label htmlFor>` bindings and inline validation feedback.
- **Performance**: Optimize LCP and INP; avoid layout shift (CLS) by reserving media/chart dimensions.
- **Numbers & Motion**: Use `tabular-nums` for dynamic numbers; respect `prefers-reduced-motion`.
