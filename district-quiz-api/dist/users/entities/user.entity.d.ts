export declare class User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    failedLogins: number;
    lockedUntil: Date | null;
    createdAt: Date;
}
