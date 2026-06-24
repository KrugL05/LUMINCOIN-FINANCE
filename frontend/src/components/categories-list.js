import * as bootstrap from 'bootstrap';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';

export class CategoriesList {
    constructor(type) {
        this.type = type;
        this.apiPath = '/categories/' + type;
        this.basePath = type === 'income' ? '/income' : '/expenses';
        this.categoryToDelete = null;

        this.container = document.getElementById('categoriesContainer');
        this.addCard = this.container.querySelector('.category-card-add');
        this.deleteModalElement = document.getElementById('deleteCategoryModal');
        this.confirmDeleteButton = document.getElementById('confirmDeleteCategory');

        this.confirmDeleteButton.addEventListener('click', this.deleteCategory.bind(this));

        this.loadCategories();
    }

    async loadCategories() {
        const result = await HttpUtils.request(this.apiPath);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }
        if (result.error || !Array.isArray(result.response)) {
            return;
        }

        this.container.querySelectorAll('.category-card:not(.category-card-add)').forEach((card) => card.remove());

        result.response.forEach((category) => {
            this.container.insertBefore(this.createCard(category), this.addCard);
        });
    }

    createCard(category) {
        const card = document.createElement('div');
        card.className = 'category-card card';
        card.innerHTML = `
            <div class="card-body">
                <h2 class="h4 fw-bold text-primary-emphasis mb-3"></h2>
                <div class="d-flex gap-2">
                    <a href="${this.basePath}/edit?id=${category.id}" class="btn btn-primary">Редактировать</a>
                    <button type="button" class="btn btn-danger">Удалить</button>
                </div>
            </div>`;
        card.querySelector('h2').innerText = category.title;
        card.querySelector('.btn-danger').addEventListener('click', () => {
            this.categoryToDelete = category.id;
            bootstrap.Modal.getOrCreateInstance(this.deleteModalElement).show();
        });
        return card;
    }

    async deleteCategory() {
        if (!this.categoryToDelete) {
            return;
        }

        const result = await HttpUtils.request(this.apiPath + '/' + this.categoryToDelete, 'DELETE');
        bootstrap.Modal.getOrCreateInstance(this.deleteModalElement).hide();

        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }

        this.categoryToDelete = null;
        this.loadCategories();
    }
}
