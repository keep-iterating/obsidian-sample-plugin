import { type App, Modal } from 'obsidian';
import { t } from './i18n';

/** Asks the user to confirm before the note is changed. */
export class ConfirmTidyModal extends Modal {
	constructor(
		app: App,
		private readonly count: number,
		private readonly onConfirm: () => void,
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl, modalEl } = this;
		modalEl.addClass('template-demo-modal');
		this.setTitle(t('modalTitle'));
		contentEl.createEl('p', {
			text: t('modalBody', { count: this.count }),
		});

		const buttons = contentEl.createDiv({
			cls: 'template-demo-modal-buttons',
		});
		buttons
			.createEl('button', { text: t('modalConfirm'), cls: 'mod-cta' })
			.addEventListener('click', () => {
				this.close();
				this.onConfirm();
			});
		buttons
			.createEl('button', { text: t('modalCancel') })
			.addEventListener('click', () => this.close());
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
