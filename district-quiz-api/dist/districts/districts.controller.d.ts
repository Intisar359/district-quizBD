import { DistrictsService } from './districts.service';
export declare class DistrictsController {
    private readonly districtsService;
    constructor(districtsService: DistrictsService);
    findAll(): Promise<import("./districts.service").DistrictItem[]>;
}
