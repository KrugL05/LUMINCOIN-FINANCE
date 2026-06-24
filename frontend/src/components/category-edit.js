import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';

export class CategoryEdit {
    constructor(type, mode) {
        this.type = type;
        this.mode = mode;
        this.apiPath = '/categories/' + type;
        this.basePath = type === 'income' ? '/income' : '/expenses';
        this.id = new URLSearchParams(window.location.search).get('id');

        this.form = document.getElementById('categoryForm');
        this.nameInput = document.getElementById('categoryName');

        this.form.addEventListener('submit', this.handleSubmit.bind(this));

        if (this.mode === 'edit') {
            this.loadCategory();
        }
    }

    async loadCategory() {
        if (!this.id) {
            openNewRoute(this.basePath);
            return;
        }

        const result = await HttpUtils.request(this.apiPath + '/' + this.id);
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

    validate() {
        if (!this.nameInput.value.trim()) {
            this.nameInput.classList.add('is-invalid');
            return false;
        }
        this.nameInput.classList.remove('is-invalid');
        return true;
    }

    async handleSubmit(event) {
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
