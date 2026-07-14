import Chart from 'chart.js/auto';
import type { ChartOptions } from 'chart.js';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import { OperationsFilter } from '../utils/operations-filter.js';
import type { Operation, OperationType } from '../types/index.js';

interface PieDataset {
    labels: string[];
    data: number[];
}

type PieChart = Chart<'pie', number[], string>;

export class Main {
    private palette = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd', '#6610f2', '#d63384', '#198754', '#0dcaf0', '#6c757d'];
    private baseOptions: ChartOptions<'pie'> = {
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

    private incomeChartInstance: PieChart | null = null;
    private expenseChartInstance: PieChart | null = null;
    private filter: OperationsFilter;

    constructor() {
        this.filter = new OperationsFilter((params) => this.loadOperations(params));
        this.loadOperations(this.filter.getParams());
    }

    async loadOperations(params: string): Promise<void> {
        const result = await HttpUtils.request<Operation[]>('/operations' + params);
        if (result.redirect) {
            openNewRoute(result.redirect);
            return;
        }

        const operations = (!result.error && Array.isArray(result.response)) ? result.response : [];

        this.incomeChartInstance = this.renderPie('incomeChart', this.incomeChartInstance, this.aggregate(operations, 'income'));
        this.expenseChartInstance = this.renderPie('expenseChart', this.expenseChartInstance, this.aggregate(operations, 'expense'));
    }

    aggregate(operations: Operation[], type: OperationType): PieDataset {
        const totals: Record<string, number> = {};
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

    renderPie(canvasId: string, current: PieChart | null, dataset: PieDataset): PieChart | null {
        const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
        if (!canvas) {
            return current;
        }

        if (current) {
            current.destroy();
        }

        return new Chart(canvas, {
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
