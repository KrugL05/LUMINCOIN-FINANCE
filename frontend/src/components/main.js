import Chart from 'chart.js/auto';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import { OperationsFilter } from '../utils/operations-filter.js';

export class Main {
    constructor() {
        this.palette = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd', '#6610f2', '#d63384', '#198754', '#0dcaf0', '#6c757d'];
        this.baseOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 20,
                        boxHeight: 10,
                        padding: 8,
                        font: {
                            size: 11,
                        },
                    },
                },
            },
        };

        this.incomeChartInstance = null;
        this.expenseChartInstance = null;

        this.filter = new OperationsFilter((params) => this.loadOperations(params));
        this.loadOperations(this.filter.getParams());
    }

    async loadOperations(params) {
        const result = await HttpUtils.request('/operations' + params);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }

        const operations = (!result.error && Array.isArray(result.response)) ? result.response : [];

        this.renderPie('incomeChart', 'incomeChartInstance', this.aggregate(operations, 'income'));
        this.renderPie('expenseChart', 'expenseChartInstance', this.aggregate(operations, 'expense'));
    }

    aggregate(operations, type) {
        const totals = {};
        operations
            .filter((operation) => operation.type === type)
            .forEach((operation) => {
                const category = operation.category || 'Без категории';
                totals[category] = (totals[category] || 0) + Number(operation.amount);
            });

        return {
            labels: Object.keys(totals),
            data: Object.values(totals),
        };
    }

    renderPie(canvasId, instanceKey, dataset) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            return;
        }

        if (this[instanceKey]) {
            this[instanceKey].destroy();
        }

        this[instanceKey] = new Chart(canvas, {
            type: 'pie',
            data: {
                labels: dataset.labels,
                datasets: [{
                    data: dataset.data,
                    backgroundColor: dataset.labels.map((label, index) => this.palette[index % this.palette.length]),
                }],
            },
            options: this.baseOptions,
        });
    }
}
