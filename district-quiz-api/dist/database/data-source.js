"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("dotenv/config");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const district_entity_1 = require("../districts/entities/district.entity");
const game_session_entity_1 = require("../game/entities/game-session.entity");
const game_round_entity_1 = require("../game/entities/game-round.entity");
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
    entities: [user_entity_1.User, district_entity_1.District, game_session_entity_1.GameSession, game_round_entity_1.GameRound],
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
});
//# sourceMappingURL=data-source.js.map