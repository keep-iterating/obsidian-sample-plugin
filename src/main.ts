import { Plugin } from 'obsidian';

/**
 * The plugin's entry point. Obsidian creates one instance of this class
 * when the plugin is enabled and calls {@link TemplateDemoPlugin.onload}.
 */
export default class TemplateDemoPlugin extends Plugin {
	/** Called when the plugin is enabled. Register commands and views here. */
	onload() {}

	/** Called when the plugin is disabled. `register*` helpers clean up automatically. */
	onunload() {}
}
