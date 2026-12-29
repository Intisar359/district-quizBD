"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameRound = void 0;
const typeorm_1 = require("typeorm");
const game_session_entity_1 = require("./game-session.entity");
const district_entity_1 = require("../../districts/entities/district.entity");
let GameRound = class GameRound {
    id;
    sessionId;
    session;
    roundNo;
    districtId;
    district;
    chosenDistrictId;
    isCorrect;
    servedAt;
    answeredAt;
};
exports.GameRound = GameRound;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], GameRound.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], GameRound.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => game_session_entity_1.GameSession, (session) => session.rounds, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'sessionId' }),
    __metadata("design:type", game_session_entity_1.GameSession)
], GameRound.prototype, "session", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], GameRound.prototype, "roundNo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 3 }),
    __metadata("design:type", String)
], GameRound.prototype, "districtId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => district_entity_1.District),
    (0, typeorm_1.JoinColumn)({ name: 'districtId' }),
    __metadata("design:type", district_entity_1.District)
], GameRound.prototype, "district", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 3, nullable: true }),
    __metadata("design:type", Object)
], GameRound.prototype, "chosenDistrictId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', nullable: true }),
    __metadata("design:type", Object)
], GameRound.prototype, "isCorrect", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], GameRound.prototype, "servedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], GameRound.prototype, "answeredAt", void 0);
exports.GameRound = GameRound = __decorate([
    (0, typeorm_1.Entity)('game_rounds'),
    (0, typeorm_1.Unique)(['sessionId', 'roundNo'])
], GameRound);
//# sourceMappingURL=game-round.entity.js.map