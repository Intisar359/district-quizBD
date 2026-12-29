import { Repository } from 'typeorm';
import { District } from './entities/district.entity';
export interface DistrictItem {
    id: string;
    name: string;
    division: string;
}
export declare class DistrictsService {
    private readonly districtsRepo;
    constructor(districtsRepo: Repository<District>);
    findAll(): Promise<DistrictItem[]>;
}
