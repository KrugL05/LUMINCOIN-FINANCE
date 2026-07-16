import type { FilterPeriod } from '../types/index.js';

export class OperationsFilter {
    private onChange: (params: string) => void;
    private period: FilterPeriod = 'today';
    private dateFrom = '';
    private dateTo = '';

    private container: HTMLElement | null;
    private buttons: HTMLElement[] = [];
    private intervalBlock: HTMLElement | null = null;
    private dateFromInput: HTMLInputElement | null = null;
    private dateToInput: HTMLInputElement | null = null;

    constructor(onChange: (params: string) => void) {
        this.onChange = onChange;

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

    selectPeriod(button: HTMLElement): void {
        this.buttons.forEach((item) => {
            item.classList.remove('btn-secondary');
            item.classList.add('btn-outline-secondary');
        });
        button.classList.remove('btn-outline-secondary');
        button.classList.add('btn-secondary');

        this.period = (button.dataset.period as FilterPeriod) || 'today';

        if (this.intervalBlock) {
            this.intervalBlock.classList.toggle('d-none', this.period !== 'interval');
        }

        if (this.period === 'interval') {
            this.handleDateChange();
            return;
        }

        this.notify();
    }

    handleDateChange(): void {
        this.dateFrom = this.dateFromInput ? this.dateFromInput.value : '';
        this.dateTo = this.dateToInput ? this.dateToInput.value : '';

        if (this.period === 'interval' && (!this.dateFrom || !this.dateTo)) {
            return;
        }

        this.notify();
    }

    notify(): void {
        if (this.onChange) {
            this.onChange(this.getParams());
        }
    }

    getParams(): string {
        let query = '?period=' + this.period;
        if (this.period === 'interval' && this.dateFrom && this.dateTo) {
            query += '&dateFrom=' + this.dateFrom + '&dateTo=' + this.dateTo;
        }
        return query;
    }
}
