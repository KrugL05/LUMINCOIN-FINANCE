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
                boxWidth: 35,
                boxHeight: 10,
                padding: 12,
                font: {
                    size: 12,
                },
            },
        },
    },
};

const incomeCanvas = document.getElementById('incomeChart');
if (incomeCanvas) {
    new Chart(incomeCanvas, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: [25, 35, 15, 15, 10],
                backgroundColor: colors,
            }],
        },
        options: baseOptions,
    });
}

const expenseCanvas = document.getElementById('expenseChart');
if (expenseCanvas) {
    new Chart(expenseCanvas, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: [10, 15, 30, 25, 20],
                backgroundColor: colors,
            }],
        },
        options: baseOptions,
    });
}
