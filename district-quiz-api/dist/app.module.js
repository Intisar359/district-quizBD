"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const auth_module_1 = require("./auth/auth.module");
const game_module_1 = require("./game/game.module");
const leaderboard_module_1 = require("./leaderboard/leaderboard.module");
const health_controller_1 = require("./health.controller");
const districts_module_1 = require("./districts/districts.module");
function validateEnv(config) {
    if (!config.JWT_SECRET || typeof config.JWT_SECRET !== 'string') {
        throw new Error('Missing required environment variable: JWT_SECRET');
    }
    if (!config.DATABASE_URL || typeof config.DATABASE_URL !== 'string') {
        throw new Error('Missing required environment variable: DATABASE_URL');
    }
    return config;
}
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validate: validateEnv,
            }),
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                url: process.env.DATABASE_URL,
                autoLoadEntities: true,
                synchronize: false,
                extra: { max: 5 },
            }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60_000,
                    limit: 100,
                },
            ]),
            auth_module_1.AuthModule,
            game_module_1.GameModule,
            leaderboard_module_1.LeaderboardModule,
            auth_module_1.AuthModule,
            districts_module_1.DistrictsModule,
            game_module_1.GameModule,
            leaderboard_module_1.LeaderboardModule,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map