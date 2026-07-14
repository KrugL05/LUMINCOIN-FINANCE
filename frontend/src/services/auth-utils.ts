import { config } from '../config/config.js';
import type { UserInfo, RefreshResponse } from '../types/index.js';

export class AuthUtils {
    static accessTokenKey = 'accessToken';
    static refreshTokenKey = 'refreshToken';
    static userInfoKey = 'userInfo';

    static setTokens(accessToken: string, refreshToken: string): void {
        localStorage.setItem(this.accessTokenKey, accessToken);
        localStorage.setItem(this.refreshTokenKey, refreshToken);
    }

    static getAccessToken(): string | null {
        return localStorage.getItem(this.accessTokenKey);
    }

    static getRefreshToken(): string | null {
        return localStorage.getItem(this.refreshTokenKey);
    }

    static removeTokens(): void {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoKey);
    }

    static setUserInfo(info: UserInfo): void {
        localStorage.setItem(this.userInfoKey, JSON.stringify(info));
    }

    static getUserInfo(): UserInfo | null {
        const info = localStorage.getItem(this.userInfoKey);
        return info ? JSON.parse(info) : null;
    }

    static async updateRefreshToken(): Promise<boolean> {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
            this.removeTokens();
            return false;
        }

        try {
            const response = await fetch(config.api + '/refresh', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken: refreshToken, rememberMe: false }),
            });

            if (response.status === 200) {
                const result: RefreshResponse = await response.json();
                if (result && result.tokens && result.tokens.accessToken && result.tokens.refreshToken) {
                    this.setTokens(result.tokens.accessToken, result.tokens.refreshToken);
                    return true;
                }
            }
        } catch (error) {
            console.log(error);
        }

        this.removeTokens();
        return false;
    }
}
