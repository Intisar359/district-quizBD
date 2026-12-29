import { MigrationInterface, QueryRunner } from "typeorm";
export declare class Init1798554330804 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
