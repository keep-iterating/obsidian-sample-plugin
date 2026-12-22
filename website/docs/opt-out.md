---
title: Opt out a note
readme: false
---

To stop Template Demo from changing a specific note, add this to the note's frontmatter:

```yaml
---
template-demo: false
---
```

When you run **Tidy whitespace in current note** on that note, the plugin shows "This note has opted out of Template Demo" and leaves the note unchanged.

Removing the property, or setting it to `true`, turns tidying back on for that note.
