export interface LoginData {
    user: User;
    token: string
    success: boolean;
}

export interface User {
    email: string;
    password: string;
}

export interface RegisterInfo {
    fullName: string;
    email: string;
    password: string;
    username: string,
    confirmPassword: string;,
}