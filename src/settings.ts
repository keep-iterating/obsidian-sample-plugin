import {
	PluginSettingTab,
	Setting,
	type SettingDefinitionItem,
} from 'obsidian';
import { t } from './i18n';
import type TemplateDemoPlugin from './main';

export interface TemplateDemoSettings {
	collapseBlankLines: boolean;
	confirmBeforeTidy: boolean;
}

export const DEFAULT_SETTINGS: TemplateDemoSettings = {
	collapseBlankLines: true,
	confirmBeforeTidy: true,
};

/** The plugin's page in Settings. Each toggle saves as soon as it changes. */
export class TemplateDemoSettingTab extends PluginSettingTab {
	constructor(private readonly plugin: TemplateDemoPlugin) {
		super(plugin.app, plugin);
	}

	private toggles(): {
		key: keyof TemplateDemoSettings;
		name: string;
		desc: string;
	}[] {
		return [
			{
				key: 'collapseBlankLines',
				name: t('settingCollapseName'),
				desc: t('settingCollapseDesc'),
			},
			{
				key: 'confirmBeforeTidy',
				name: t('settingConfirmName'),
				desc: t('settingConfirmDesc'),
			},
		];
	}

	/** Obsidian 1.13 and later render from these definitions, and search them. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return this.toggles().map(({ key, name, desc }) => ({
			name,
			desc,
			control: { type: 'toggle', key },
		}));
	}

	/** Fallback for Obsidian versions before 1.13, which ignore the definitions. */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		for (const { key, name, desc } of this.toggles()) {
			new Setting(containerEl)
				.setName(name)
				.setDesc(desc)
				.addToggle((toggle) =>
					toggle
						.setValue(this.plugin.settings[key])
						.onChange(async (value) => {
							this.plugin.settings[key] = value;
							await this.plugin.saveSettings();
						}),
				);
		}
	}
}
