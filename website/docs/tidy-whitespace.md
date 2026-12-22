---
title: Tidy whitespace
readme: true
readme_order: 10
---

Run **Tidy whitespace in current note** from the command palette, or select the **Tidy whitespace** icon in the left ribbon. The plugin cleans the active note and shows how many lines it changed. If nothing needs changing, it says so.

## What it changes

- It removes spaces and tabs at the end of a line.
- If **Collapse blank lines** is on, it replaces a run of blank lines with a single blank line.

## What it leaves alone

The plugin never changes these parts of a note:

- Frontmatter at the top of the note.
- Fenced code blocks, written with three backticks or three tildes.
- Inline code, such as `npm run build`.

A note can also [opt out](opt-out.md) completely.

## Hard line breaks

Removing trailing spaces also removes Markdown hard line breaks that are made with two spaces at the end of a line. After tidying, those two lines join into one paragraph.

To keep a hard line break, end the line with a backslash (`\`) instead of two spaces. A backslash is not whitespace, so tidying leaves it in place. You can also leave Obsidian's **Strict line breaks** setting off, so single line breaks in your notes show as line breaks without any trailing spaces.

## Before and after

Trailing spaces and a run of blank lines:

```text
First line
Second line



Third line
```

become:

```text
First line
Second line

Third line
```
