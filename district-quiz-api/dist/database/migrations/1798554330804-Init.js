"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Init1798554330804 = void 0;
class Init1798554330804 {
    name = 'Init1798554330804';
    async up(queryRunner) {
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(30) NOT NULL, "email" character varying(255) NOT NULL, "passwordHash" character varying(255) NOT NULL, "failedLogins" integer NOT NULL DEFAULT '0', "lockedUntil" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "districts" ("id" character varying(3) NOT NULL, "name" character varying(100) NOT NULL, "division" character varying(50) NOT NULL, CONSTRAINT "UQ_6a6fd6d258022e5576afbad90b4" UNIQUE ("name"), CONSTRAINT "PK_972a72ff4e3bea5c7f43a2b98af" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "game_rounds" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "sessionId" uuid NOT NULL, "roundNo" integer NOT NULL, "districtId" character varying(3) NOT NULL, "chosenDistrictId" character varying(3), "isCorrect" boolean, "servedAt" TIMESTAMP WITH TIME ZONE, "answeredAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_2c0030e4cbf724f8e3c9b722dbd" UNIQUE ("sessionId", "roundNo"), CONSTRAINT "PK_9f9de91990bb512595f1058b98c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "game_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'active', "currentRound" integer NOT NULL DEFAULT '1', "correctCount" integer NOT NULL DEFAULT '0', "penaltyMs" integer NOT NULL DEFAULT '0', "totalMs" integer, "startedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "finishedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_e25fa82d55744e55000c3288fdc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b15b7b5db4f2e2cfeed7c3f199" ON "game_sessions"  ("status", "totalMs") `);
        await queryRunner.query(`ALTER TABLE "game_rounds" ADD CONSTRAINT "FK_d3d623dd0f62757f10d2af12ad6" FOREIGN KEY ("sessionId") REFERENCES "game_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_rounds" ADD CONSTRAINT "FK_d40038528946dd4413fac8bfe63" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_sessions" ADD CONSTRAINT "FK_6fafb2f50848b51f214a1cbce2f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "game_sessions" DROP CONSTRAINT "FK_6fafb2f50848b51f214a1cbce2f"`);
        await queryRunner.query(`ALTER TABLE "game_rounds" DROP CONSTRAINT "FK_d40038528946dd4413fac8bfe63"`);
        await queryRunner.query(`ALTER TABLE "game_rounds" DROP CONSTRAINT "FK_d3d623dd0f62757f10d2af12ad6"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b15b7b5db4f2e2cfeed7c3f199"`);
        await queryRunner.query(`DROP TABLE "game_sessions"`);
        await queryRunner.query(`DROP TABLE "game_rounds"`);
        await queryRunner.query(`DROP TABLE "districts"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
exports.Init1798554330804 = Init1798554330804;
//# sourceMappingURL=1798554330804-Init.js.map