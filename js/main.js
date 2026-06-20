const navLinks = document.querySelectorAll('.sidebar-nav .nav-link:not(.categories-toggle)');
navLinks.forEach((link) => {
    link.addEventListener('click', function () {
        navLinks.forEach((l) => l.classList.remove('active'));
        this.classList.add('active');
    });
});

const labels = ['Red', 'Orange', 'Yellow', 'Green', 'Blue'];
const colors = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd'];

const baseOptions = {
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

function renderPie(canvasId, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
        return;
    }

    new Chart(canvas, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
            }],
        },
        options: baseOptions,
    });
}

renderPie('incomeChart', [25, 35, 15, 15, 10]);
renderPie('expenseChart', [10, 15, 30, 25, 20]);
