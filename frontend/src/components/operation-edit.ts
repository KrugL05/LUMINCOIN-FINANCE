import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import type { Operation, Category, Balance, OperationType, EditMode } from '../types/index.js';

export class OperationEdit {
    private mode: EditMode;
    private id: string | null;
    private queryType: string | null;

    private balance = 0;
    private oldType: OperationType | null = null;
    private oldAmount = 0;

    private form = document.getElementById('operationForm') as HTMLFormElement;
    private typeInput = document.getElementById('operationType') as HTMLSelectElement;
    private categoryInput = document.getElementById('operationCategory') as HTMLSelectElement;
    private amountInput = document.getElementById('operationAmount') as HTMLInputElement;
    private dateInput = document.getElementById('operationDate') as HTMLInputElement;
    private commentInput = document.getElementById('operationComment') as HTMLInputElement;
    private errorBlock = document.getElementById('operationError') as HTMLElement;

    constructor(mode: EditMode) {
        this.mode = mode;
        const params = new URLSearchParams(window.location.search);
        this.id = params.get('id');
        this.queryType = params.get('type');

        this.typeInput.addEventListener('change', () => this.loadCategories());
        this.form.addEventListener('submit', this.handleSubmit.bind(this));

        this.init();
    }

    async loadBalance(): Promise<void> {
        const result = await HttpUtils.request<Balance>('/balance');
        if (!result.error && result.response && result.response.balance !== undefined) {
            this.balance = Number(result.response.balance);
        }
    }

    async init(): Promise<void> {
        await this.loadBalance();

        if (this.mode === 'create') {
            if (this.queryType === 'income' || this.queryType === 'expense') {
                this.typeInput.value = this.queryType;
            }
            await this.loadCategories();
            return;
        }

        if (!this.id) {
            openNewRoute('/operations');
            return;
        }

        const result = await HttpUtils.request<Operation>('/operations/' + this.id);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error || !result.response || !result.response.id) {
            openNewRoute('/operations');
            return;
        }

        const operation = result.response;
        this.oldType = operation.type;
        this.oldAmount = Number(operation.amount);
        this.typeInput.value = operation.type;
        this.amountInput.value = String(operation.amount);
        this.dateInput.value = operation.date;
        this.commentInput.value = operation.comment || '';

        await this.loadCategories(operation.category);
    }

    async loadCategories(selectedTitle?: string): Promise<void> {
        const type = this.typeInput.value;
        if (type !== 'income' && type !== 'expense') {
            return;
        }

        const result = await HttpUtils.request<Category[]>('/categories/' + type);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error || !Array.isArray(result.response)) {
            return;
        }

        this.categoryInput.innerHTML = '<option value="" selected disabled>Категория...</option>';
        result.response.forEach((category) => {
            const option = document.createElement('option');
            option.value = String(category.id);
            option.innerText = category.title ?? '';
            if (selectedTitle && category.title === selectedTitle) {
                option.selected = true;
            }
            this.categoryInput.appendChild(option);
        });
    }

    validate(): boolean {
        let valid = true;

        const fields: { input: HTMLElement; ok: boolean }[] = [
            { input: this.typeInput, ok: this.typeInput.value === 'income' || this.typeInput.value === 'expense' },
            { input: this.categoryInput, ok: !!this.categoryInput.value },
            { input: this.amountInput, ok: !!this.amountInput.value && Number(this.amountInput.value) > 0 },
            { input: this.dateInput, ok: !!this.dateInput.value },
            { input: this.commentInput, ok: !!this.commentInput.value.trim() },
        ];

        fields.forEach((field) => {
            if (field.ok) {
                field.input.classList.remove('is-invalid');
            } else {
                field.input.classList.add('is-invalid');
                valid = false;
            }
        });

        return valid;
    }

    showError(message: string): void {
        this.errorBlock.innerText = message;
        this.errorBlock.classList.remove('d-none');
    }

    clearError(): void {
        this.errorBlock.innerText = '';
        this.errorBlock.classList.add('d-none');
    }

    async handleSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.clearError();

        if (!this.validate()) {
            return;
        }

        const amount = Number(this.amountInput.value);
        if (this.typeInput.value === 'expense') {
            let available = this.balance;
            if (this.mode === 'edit' && this.oldType === 'expense') {
                available += this.oldAmount;
            }
            if (amount > available) {
                this.amountInput.classList.add('is-invalid');
                this.showError('Расход не может быть больше баланса (' + available + '$)');
                return;
            }
        }

        const body = {
            type: this.typeInput.value,
            category_id: Number(this.categoryInput.value),
            amount: amount,
            date: this.dateInput.value,
            comment: this.commentInput.value.trim(),
        };

        const result = this.mode === 'create'
            ? await HttpUtils.request('/operations', 'POST', true, body)
            : await HttpUtils.request('/operations/' + this.id, 'PUT', true, body);

        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error) {
            return;
        }

        openNewRoute('/operations');
    }
}
