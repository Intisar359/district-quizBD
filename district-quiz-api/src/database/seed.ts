import 'dotenv/config';
import { AppDataSource } from './data-source';
import { District } from '../districts/entities/district.entity';
import districtsData from './districts.json';

interface DistrictSeedItem {
  id: string;
  name: string;
  division: string;
}

async function seed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    const repo = AppDataSource.getRepository(District);
    const items = districtsData as DistrictSeedItem[];

    await repo
      .createQueryBuilder()
      .insert()
      .into(District)
      .values(items)
      .orUpdate(['name', 'division'], ['id'])
      .execute();

    const count = await repo.count();
    console.log(`Seed complete. Total districts in DB: ${count}`);
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((err: unknown) => {
  console.error('Seed failed:', err);
  process.exit(1);
});