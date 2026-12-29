import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
export interface JwtPayload {
    sub: string;
    email: string;
    name: string;
}
export interface AuthenticatedUser {
    userId: string;
    email: string;
    name: string;
}
export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}
export declare class JwtAuthGuard implements CanActivate {
    private readonly jwtService;
    constructor(jwtService: JwtService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
