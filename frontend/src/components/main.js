import Chart from 'chart.js/auto';

export class Main {
    constructor() {
        this.labels = ['Red', 'Orange', 'Yellow', 'Green', 'Blue'];
        this.colors = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd'];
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

        this.renderPie('incomeChart', [25, 35, 15, 15, 10]);
        this.renderPie('expenseChart', [10, 15, 30, 25, 20]);
    }

    renderPie(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            return;
        }

        new Chart(canvas, {
            type: 'pie',
            data: {
                labels: this.labels,
                datasets: [{
                    data: data,
                    backgroundColor: this.colors,
                }],
            },
            options: this.baseOptions,
        });
    }
}
