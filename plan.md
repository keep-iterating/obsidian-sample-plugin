Obsidian Plugin Product Requirements Document (PRD) Master Specification (v2)

1. Product Requirements Document Overview and Core Philosophy

This Product Requirements Document (PRD) establishes a standardized, production-ready specification for building Obsidian community plugins using artificial intelligence and modern software engineering practices. As documented in the official Obsidian Sample Plugin repository and demonstrated across Johan Sanneblad's popular plugins such as Better Paste, Notebook Navigator, and MarkdownPoint, high-quality Obsidian plugins require a disciplined architectural foundation, clean user interface integration, and robust open-source packaging.

1.1 Core Architectural Principles

* Local-First and File-Over-App Philosophy: Software must prioritize user data longevity and ownership. As emphasized in Johan Sanneblad's development philosophy for Notebook Navigator and MarkdownPoint, plugins operate directly on local Markdown files and standard vault assets without proprietary lock-in. Plugins must never reorganize, move, or modify vault notes unprompted, ensuring that uninstalling a plugin leaves the user's vault completely intact.
* Dual-Repository Ecosystem Packaging: Following the distribution pattern of Better Paste and Notebook Navigator, every plugin project maintains two separate repositories: a dedicated plugin code repository housing the TypeScript source and build workflows, and a secondary website repository powering an interactive product landing page, user documentation, and community hub.
* Zero Telemetry and Local Privacy: Plugins must operate deterministically within the local Obsidian application environment. No telemetry, user analytics, or background tracking scripts are permitted. Network requests are strictly limited to explicit, user-initiated operations, such as downloading pasted external images or fetching web page titles.
* Code Fencing and Frontmatter Integrity: Automated text manipulation features must preserve code structures. As implemented in Better Paste, processing rules must leave fenced code blocks, inline code, and YAML frontmatter untouched, ensuring code remains byte-for-byte identical.
* Default Multi-Language Localization: All user-facing text elements—including setting labels, modal dialogs, notices, and command titles—must support multi-language translation, catering to Obsidian's global user base across more than twenty languages.

2. Dual-Repository Ecosystem and Packaging Standard

To deliver a polished product experience, every Obsidian plugin architecture is structured around two specialized GitHub repositories that separate core code execution from public documentation and community outreach.

2.1 Ecosystem Reference Repositories Index

The reference architecture draws directly from official community templates and Johan Sanneblad's production open-source ecosystem:

Repository / Site Name	Canonical URL / Identifier	Role & Architectural Purpose
Obsidian Sample Plugin	https://github.com/obsidianmd/obsidian-sample-plugin	Official starter template with ESBuild configuration, TypeScript definitions, and tag-push GitHub Actions release workflows.
Obsidian Community Releases	https://github.com/obsidianmd/obsidian-releases	Official registry repository for submitting community plugins to the Obsidian application catalog.
Notebook Navigator Plugin	https://github.com/johansan/notebook-navigator	Open-source code repository for the dual-pane file explorer, calendar, and task management plugin.
Notebook Navigator Website	https://notebooknavigator.com/	Dedicated product website, user documentation (docs.html), theming guide, and deep-link installer.
Better Paste Plugin	https://github.com/johansan/better-paste	Open-source code repository for automated link cleanup, image pasting, terminal output formatting, and regex rules.
Better Paste Website	https://betterpaste.md/	Product landing site, interactive before-and-after showcase, user documentation, and wiki.
Featured Image Plugin	https://github.com/johansan/obsidian-featured-image	Open-source plugin repository for managing feature images across notes and folders.
Pixel Perfect Image Plugin	https://github.com/johansan/pixel-perfect-image	Open-source plugin repository for exact pixel rendering and image display adjustments.
MarkdownPoint Format Specification	https://github.com/markdownpoint/format	File format specification repository for the MarkdownPoint presentation ecosystem.
Author Profile & Sponsorship	https://github.com/johansan / https://github.com/sponsors/johansan	Open-source author hub, issue tracking, and community sponsorship integration.

2.2 Repository Roles and Architecture Comparison

Architectural Dimension	Plugin Code Repository (obsidian-plugin-id)	Documentation Website Repository (plugin-website)
Primary Objective	Source code compilation, testing, and release artifact generation	User onboarding, documentation, marketing, and community support
Reference Implementation	obsidianmd/obsidian-sample-plugin, johansan/better-paste	betterpaste.md, notebooknavigator.com
Core Technologies	TypeScript, Node.js, ESBuild, GitHub Actions, Obsidian API	HTML5, CSS3, JavaScript, static site generator, custom domain
Key Output Files	main.js, manifest.json, styles.css attached to GitHub Releases	Product landing page, docs.html, API reference, showcase examples
User Interaction	Installed directly inside Obsidian (.obsidian/plugins/)	Browsed via web browsers and deep-linked URI handlers (obsidian://show-plugin?id=...)
Licensing & Governance	Open-source (GPL-3.0 or 0BSD), issue tracking, version tags	Open documentation, community links, support and sponsorship hubs

2.3 Plugin Code Repository Standards

The primary code repository manages source control, automated compilation, and official release tags:

* Repository Naming Convention: Formatted as obsidian-<plugin-id> or <plugin-id> (for example, obsidian-better-paste or notebook-navigator).
* Open Source Licensing: Standardized under open-source licenses such as GPL-3.0 or 0BSD.
* Automated Release Attachments: Every tag-based release publishes main.js, manifest.json, and styles.css directly to GitHub Releases with build provenance attestations.

2.4 Documentation Website Repository Standards

Following the precedent set by betterpaste.md, notebooknavigator.com, and markdownpoint.com, the documentation repository provides a dedicated web presence:

* Custom Domain and Branding: Configured with a memorable custom domain or GitHub Pages URL.
* Navigation Header: Quick links to Product Features, Showcase Examples, Installation Guides, Documentation (docs.html), and GitHub Sponsorship (sponsors/username).
* Deep-Link Installation Handler: Prominent installation buttons utilizing Obsidian's URI scheme (obsidian://show-plugin?id=plugin-id) to open the plugin directly within the Obsidian application settings.
* Interactive Showcase Grid: Concrete before-and-after examples demonstrating plugin features (such as cleaning up Safari images, stripping URL tracking parameters, or formatting Markdown tables).
* Community and Support Integration: Footers linking directly to Discord servers, Reddit subreddits, GitHub Issue trackers, and author profiles.

3. Technical Stack and File Structure Standards

Derived from the modernized obsidian-sample-plugin template, plugins are constructed using TypeScript and bundled into a single JavaScript executable via ESBuild.

3.1 Repository Directory Layout

Path / File	Role and Description
.github/workflows/release.yml	GitHub Actions workflow for automated building, attestation, and drafting releases
src/main.ts	Main plugin entry point extending Obsidian's core Plugin class
src/settings.ts	Plugin settings tab implementation extending PluginSettingTab
src/modals.ts	Custom interactive dialogs extending Obsidian's Modal class
src/i18n/	Localization dictionaries for multi-language string resolution
.editorconfig	Ensures consistent indentation, character encoding, and trailing whitespace
.gitignore	Prevents commit of node_modules, main.js, and temporary build outputs
.npmrc	Sets tag-version-prefix="" so npm version tags match semantic versioning without a v prefix
AGENTS.md	Provides guidance and best practices for AI coding assistants working in the repository
LICENSE	Open-source software license (such as 0BSD or GPL-3.0)
README.md	Primary developer documentation, build instructions, and community release submission steps
esbuild.config.mjs	ESBuild script bundling TypeScript source files into main.js
eslint.config.mts	ESLint rules verifying TypeScript quality and Obsidian API compliance
manifest.json	Required manifest containing plugin ID, name, version, description, and minimum app version
package.json	Project dependencies, dev scripts (dev, build), and version management hooks
styles.css	Plugin stylesheet utilizing native Obsidian CSS variables for seamless theme integration
tsconfig.json	TypeScript compiler configuration targeting modern ECMAScript standards
version-bump.mjs	Custom node script updating version numbers across manifest, package, and version mapping files
versions.json	Compatibility matrix mapping plugin versions to minimum required Obsidian app versions

3.2 Manifest Configuration (manifest.json)

The manifest file registers the plugin within Obsidian's application framework:

{
  "id": "sample-plugin-id",
  "name": "Sample Plugin Name",
  "version": "1.0.0",
  "minAppVersion": "1.4.0",
  "description": "A concise description of the plugin functionality.",
  "author": "Author Name",
  "authorUrl": "https://example.com",
  "isDesktopOnly": false
}


4. Functional Specifications and Obsidian API Integration

Plugins must implement clear lifecycle management, UI control registration, and configuration persistence using the official Obsidian API (obsidian.d.ts).

4.1 Lifecycle Management

* onload() Initialization:
  * Asynchronously load stored user settings using this.loadData() combined with default settings.
  * Register ribbon icons via this.addRibbonIcon() for quick visual access.
  * Add command palette entries using this.addCommand().
  * Register setting tabs via this.addSettingTab().
  * Register DOM and window event listeners using this.registerDomEvent() to ensure automatic cleanup upon plugin deactivation.
  * Register recurring background intervals using this.registerInterval() to avoid memory leaks.
* onunload() Teardown:
  * Execute explicit cleanup of custom event emitters or external resources.

4.2 User Interface Integration Points

* Ribbon Action Icon: Displays an icon in Obsidian's left ribbon bar, triggering modal dialogs or primary workflow commands upon click.
* Command Palette Entries: Registers user commands available through the palette (Cmd/Ctrl+P), supporting custom hotkey assignment and editor context callbacks.
* Modal Dialogs: Interactive popups extending Modal for complex settings, selection lists, or user confirmations.
* Settings Tab Panel: Configuration interface extending PluginSettingTab. Includes organized setting sections using native components (Setting.addToggle, Setting.addText, Setting.addDropdown, Setting.addSlider), persisting configuration instantly via await this.saveData(this.settings).

4.3 Granular Frontmatter Controls

Following the design pattern established by Better Paste, plugins providing automated text processing must support note-level frontmatter property overrides:

* Disable Overrides (bp: false): If a note's frontmatter contains a disable flag, automated processing is skipped for that specific note.
* Force Enable Overrides (bp: true): If a note contains an enable flag, processing executes even if the feature is toggled off globally in plugin settings.

5. Security, Vault Safety, and Privacy Protocols

5.1 Local-First Privacy Guarantee

* Zero Analytics: No telemetry, crash reporting, or user tracking scripts are permitted.
* Controlled External Requests: Network communication is permitted only when explicitly requested by the user (for example, fetching external web page titles or downloading images from remote URLs).
* Isolated Vault Storage: All plugin data and configuration files must reside within .obsidian/plugins/plugin-id/.

5.2 Content Preservation Safeguards

* Non-Destructive Operations: Plugins must never alter note structures, file locations, or frontmatter unless instructed by the user.
* Code and Markup Isolation: Processing engines must ignore fenced code blocks, inline code markdown, and frontmatter headers, preserving original code formatting byte-for-byte.

6. Automated Build, Versioning, and Release Pipeline

6.1 Version Synchronization Protocol

Executing npm version patch, npm version minor, or npm version major triggers version-bump.mjs to synchronize version numbers across three core files:

1. package.json: Updates the primary package version string.
2. manifest.json: Updates the plugin version field (and minimum Obsidian version if specified).
3. versions.json: Appends a new version compatibility entry mapping the plugin version to minAppVersion.

6.2 GitHub Actions Release Workflow

Upon pushing a semantic version tag (such as 1.0.1), GitHub Actions builds the plugin, generates build provenance attestations, and drafts a GitHub release containing main.js, manifest.json, and styles.css.

7. Master LLM Prompt Instructions

When instructing an AI coding assistant (such as Claude, ChatGPT, or Cursor) to build an Obsidian plugin, provide the following structured instructions alongside this PRD document:

Build the requested Obsidian plugin in strict compliance with the following architectural requirements:

1. Technical Stack: TypeScript, extending Obsidian's Plugin class. Compile using ESBuild into a single main.js output file.
2. Reference Template & Repositories: Base build configuration on obsidianmd/obsidian-sample-plugin (https://github.com/obsidianmd/obsidian-sample-plugin). Reference production patterns from johansan/better-paste (https://github.com/johansan/better-paste) and johansan/notebook-navigator (https://github.com/johansan/notebook-navigator).
3. Dual-Repository Structure: Architect the project for two repos: the code repo (obsidian-plugin-id) and the docs site repo (plugin-website).
4. File Structure: Provide production-ready code for src/main.ts, src/settings.ts, manifest.json, esbuild.config.mjs, package.json, and styles.css.
5. Vault Integrity: Implement non-destructive file operations. Never alter code blocks, fenced code, or YAML frontmatter during automated text processing. Respect note-level frontmatter flags (e.g., plugin-id: false).
6. Privacy Protocol: Guarantee zero telemetry and zero background analytics.
7. Lifecycle & Resource Management: Register all event listeners, intervals, commands, and ribbon icons using official Obsidian API hooks (this.registerDomEvent, this.registerInterval, this.addCommand, this.addRibbonIcon) to ensure clean unloading.
8. User Interface & Styling: Apply native Obsidian CSS variables for all UI elements, settings tabs, and modal components.
9. Localization: Structure all user-visible strings to support multi-language translation.
