"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const data_source_1 = require("./data-source");
const district_entity_1 = require("../districts/entities/district.entity");
const districts_json_1 = __importDefault(require("./districts.json"));
async function seed() {
    await data_source_1.AppDataSource.initialize();
    try {
        const repo = data_source_1.AppDataSource.getRepository(district_entity_1.District);
        const items = districts_json_1.default;
        await repo
            .createQueryBuilder()
            .insert()
            .into(district_entity_1.District)
            .values(items)
            .orUpdate(['name', 'division'], ['id'])
            .execute();
        const count = await repo.count();
        console.log(`Seed complete. Total districts in DB: ${count}`);
    }
    finally {
        await data_source_1.AppDataSource.destroy();
    }
}
seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map