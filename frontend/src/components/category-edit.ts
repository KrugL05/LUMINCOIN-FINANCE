import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import type { Category, OperationType, EditMode } from '../types/index.js';

export class CategoryEdit {
    private type: OperationType;
    private mode: EditMode;
    private apiPath: string;
    private basePath: string;
    private id: string | null;

    private form = document.getElementById('categoryForm') as HTMLFormElement;
    private nameInput = document.getElementById('categoryName') as HTMLInputElement;

    constructor(type: OperationType, mode: EditMode) {
        this.type = type;
        this.mode = mode;
        this.apiPath = '/categories/' + type;
        this.basePath = type === 'income' ? '/income' : '/expenses';
        this.id = new URLSearchParams(window.location.search).get('id');

        this.form.addEventListener('submit', this.handleSubmit.bind(this));

        if (this.mode === 'edit') {
            this.loadCategory();
        }
    }

    async loadCategory(): Promise<void> {
        if (!this.id) {
            openNewRoute(this.basePath);
            return;
        }

        const result = await HttpUtils.request<Category>(this.apiPath + '/' + this.id);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error || !result.response || !result.response.title) {
            openNewRoute(this.basePath);
            return;
        }

        this.nameInput.value = result.response.title;
    }

    validate(): boolean {
        if (!this.nameInput.value.trim()) {
            this.nameInput.classList.add('is-invalid');
            return false;
        }
        this.nameInput.classList.remove('is-invalid');
        return true;
    }

    async handleSubmit(event: Event): Promise<void> {
        event.preventDefault();

        if (!this.validate()) {
            return;
        }

        const body = { title: this.nameInput.value.trim() };
        const result = this.mode === 'create'
            ? await HttpUtils.request(this.apiPath, 'POST', true, body)
            : await HttpUtils.request(this.apiPath + '/' + this.id, 'PUT', true, body);

        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error) {
            this.nameInput.classList.add('is-invalid');
            return;
        }

        openNewRoute(this.basePath);
    }
}
