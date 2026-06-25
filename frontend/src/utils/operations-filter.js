export class OperationsFilter {
    constructor(onChange) {
        this.onChange = onChange;
        this.period = 'today';
        this.dateFrom = '';
        this.dateTo = '';

        this.container = document.querySelector('.filters');
        if (!this.container) {
            return;
        }

        this.buttons = Array.from(this.container.querySelectorAll('.filter-period'));
        this.intervalBlock = this.container.querySelector('.filter-interval');
        this.dateFromInput = this.container.querySelector('#dateFrom');
        this.dateToInput = this.container.querySelector('#dateTo');

        this.buttons.forEach((button) => {
            button.addEventListener('click', () => this.selectPeriod(button));
        });

        if (this.dateFromInput) {
            this.dateFromInput.addEventListener('change', () => this.handleDateChange());
        }
        if (this.dateToInput) {
            this.dateToInput.addEventListener('change', () => this.handleDateChange());
        }
    }

    selectPeriod(button) {
        this.buttons.forEach((item) => {
            item.classList.remove('btn-secondary');
            item.classList.add('btn-outline-secondary');
        });
        button.classList.remove('btn-outline-secondary');
        button.classList.add('btn-secondary');

        this.period = button.dataset.period;

        if (this.intervalBlock) {
            this.intervalBlock.classList.toggle('d-none', this.period !== 'interval');
        }

        if (this.period === 'interval') {
            this.handleDateChange();
            return;
        }

        this.notify();
    }

    handleDateChange() {
        this.dateFrom = this.dateFromInput ? this.dateFromInput.value : '';
        this.dateTo = this.dateToInput ? this.dateToInput.value : '';

        if (this.period === 'interval' && (!this.dateFrom || !this.dateTo)) {
            return;
        }

        this.notify();
    }

    notify() {
        if (this.onChange) {
            this.onChange(this.getParams());
        }
    }

    getParams() {
        let query = '?period=' + this.period;
        if (this.period === 'interval' && this.dateFrom && this.dateTo) {
            query += '&dateFrom=' + this.dateFrom + '&dateTo=' + this.dateTo;
        }
        return query;
    }
}
