import { HttpUtils } from '../services/http-utils.js';
import type { Balance } from '../types/index.js';

export async function refreshBalance(): Promise<void> {
    const balanceValue = document.getElementById('balanceValue');
    if (!balanceValue) {
        return;
    }

    const result = await HttpUtils.request<Balance>('/balance');
    if (!result.error && result.response && result.response.balance !== undefined) {
        balanceValue.innerText = String(result.response.balance);
    }
}
