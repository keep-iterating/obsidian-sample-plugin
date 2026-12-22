import {
	type Editor,
	getLanguage,
	MarkdownView,
	Notice,
	Plugin,
	type TFile,
} from 'obsidian';
import { tidy } from './example/tidy';
import { setLocale, t } from './i18n';
import { ConfirmTidyModal } from './modals';
import { isOptedOut } from './core/note-opt-out';
import {
	DEFAULT_SETTINGS,
	TemplateDemoSettings,
	TemplateDemoSettingTab,
} from './settings';

/**
 * The plugin's entry point. Obsidian creates one instance of this class
 * when the plugin is enabled and calls {@link TemplateDemoPlugin.onload}.
 */
export default class TemplateDemoPlugin extends Plugin {
	settings: TemplateDemoSettings = { ...DEFAULT_SETTINGS };

	/** Called when the plugin is enabled. Register commands and views here. */
	async onload() {
		setLocale(getLanguage());
		await this.loadSettings();

		this.addRibbonIcon('eraser', t('ribbonTidy'), () => {
			const view = this.app.workspace.getActiveViewOfType(MarkdownView);
			if (view?.file) this.tidyNote(view.editor, view.file);
		});

		this.addCommand({
			id: 'tidy-whitespace',
			name: t('commandTidy'),
			editorCallback: (editor, ctx) => {
				if (ctx.file) this.tidyNote(editor, ctx.file);
			},
		});

		this.addSettingTab(new TemplateDemoSettingTab(this));
	}

	/** Called when the plugin is disabled. `register*` helpers clean up automatically. */
	onunload() {}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<TemplateDemoSettings> | null,
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	/** Shared by the command and the ribbon icon. */
	private tidyNote(editor: Editor, file: TFile) {
		const frontmatter =
			this.app.metadataCache.getFileCache(file)?.frontmatter;
		if (isOptedOut(frontmatter, this.manifest.id)) {
			new Notice(t('noticeOptedOut', { name: this.manifest.name }));
			return;
		}

		const { text, changedLines } = tidy(editor.getValue(), this.settings);
		if (changedLines === 0) {
			new Notice(t('noticeNothing'));
			return;
		}

		const apply = () => {
			const cursor = editor.getCursor();
			editor.setValue(text);
			const line = Math.min(cursor.line, editor.lastLine());
			editor.setCursor({
				line,
				ch: Math.min(cursor.ch, editor.getLine(line).length),
			});
			new Notice(t('noticeTidied', { count: changedLines }));
		};

		if (this.settings.confirmBeforeTidy) {
			new ConfirmTidyModal(this.app, changedLines, apply).open();
		} else {
			apply();
		}
	}
}
