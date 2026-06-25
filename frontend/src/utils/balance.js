import { HttpUtils } from '../services/http-utils.js';

export async function refreshBalance() {
    const balanceValue = document.getElementById('balanceValue');
    if (!balanceValue) {
        return;
    }

    const result = await HttpUtils.request('/balance');
    if (!result.error && result.response && result.response.balance !== undefined) {
        balanceValue.innerText = result.response.balance;
    }
}
