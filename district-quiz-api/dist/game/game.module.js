"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const game_session_entity_1 = require("./entities/game-session.entity");
const game_round_entity_1 = require("./entities/game-round.entity");
const district_entity_1 = require("../districts/entities/district.entity");
const game_controller_1 = require("./game.controller");
const game_service_1 = require("./game.service");
const user_throttler_guard_1 = require("./user-throttler.guard");
let GameModule = class GameModule {
};
exports.GameModule = GameModule;
exports.GameModule = GameModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([game_session_entity_1.GameSession, game_round_entity_1.GameRound, district_entity_1.District])],
        controllers: [game_controller_1.GameController],
        providers: [game_service_1.GameService, user_throttler_guard_1.UserThrottlerGuard],
    })
], GameModule);
//# sourceMappingURL=game.module.js.map