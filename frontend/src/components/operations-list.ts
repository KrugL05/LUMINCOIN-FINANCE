import * as bootstrap from 'bootstrap';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import { refreshBalance } from '../utils/balance.js';
import { OperationsFilter } from '../utils/operations-filter.js';
import type { Operation } from '../types/index.js';

export class OperationsList {
    private operationToDelete: number | null = null;

    private rows = document.getElementById('operationsRows') as HTMLElement;
    private deleteModalElement = document.getElementById('deleteOperationModal') as HTMLElement;
    private confirmDeleteButton = document.getElementById('confirmDeleteOperation') as HTMLElement;
    private filter: OperationsFilter;

    constructor() {
        this.confirmDeleteButton.addEventListener('click', this.deleteOperation.bind(this));

        this.filter = new OperationsFilter((params) => this.loadOperations(params));
        this.loadOperations(this.filter.getParams());
    }

    async loadOperations(params: string): Promise<void> {
        const result = await HttpUtils.request<Operation[]>('/operations' + params);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }

        this.rows.innerHTML = '';

        if (result.error || !Array.isArray(result.response)) {
            return;
        }

        result.response.forEach((operation, index) => {
            this.rows.appendChild(this.createRow(operation, index + 1));
        });
    }

    createRow(operation: Operation, number: number): HTMLTableRowElement {
        const row = document.createElement('tr');
        const isIncome = operation.type === 'income';
        row.innerHTML = `
            <td class="fw-bold">${number}</td>
            <td class="${isIncome ? 'text-success' : 'text-danger'}">${isIncome ? 'доход' : 'расход'}</td>
            <td class="operation-category"></td>
            <td>${operation.amount}$</td>
            <td>${this.formatDate(operation.date)}</td>
            <td class="operation-comment"></td>
            <td class="text-end text-nowrap">
                <button type="button" class="btn btn-link p-0 text-dark text-decoration-none me-3 operation-delete">
                    <i class="bi bi-trash"></i>
                </button>
                <a href="/operations/edit?id=${operation.id}" class="btn btn-link p-0 text-dark text-decoration-none">
                    <i class="bi bi-pencil"></i>
                </a>
            </td>`;
        (row.querySelector('.operation-category') as HTMLElement).innerText = operation.category || 'Без категории';
        (row.querySelector('.operation-comment') as HTMLElement).innerText = operation.comment || '';
        row.querySelector('.operation-delete')?.addEventListener('click', () => {
            this.operationToDelete = operation.id;
            bootstrap.Modal.getOrCreateInstance(this.deleteModalElement).show();
        });
        return row;
    }

    formatDate(date: string): string {
        if (!date) {
            return '';
        }
        const parts = date.split('-');
        if (parts.length !== 3) {
            return date;
        }
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }

    async deleteOperation(): Promise<void> {
        if (!this.operationToDelete) {
            return;
        }

        const result = await HttpUtils.request('/operations/' + this.operationToDelete, 'DELETE');
        bootstrap.Modal.getOrCreateInstance(this.deleteModalElement).hide();

        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }

        this.operationToDelete = null;
        this.loadOperations(this.filter.getParams());
        refreshBalance();
    }
}
