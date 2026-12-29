import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { District } from './entities/district.entity';

export interface DistrictItem {
  id: string;
  name: string;
  division: string;
}

@Injectable()
export class DistrictsService {
  constructor(
    @InjectRepository(District)
    private readonly districtsRepo: Repository<District>,
  ) {}

  async findAll(): Promise<DistrictItem[]> {
    return this.districtsRepo.find({
      select: {
        id: true,
        name: true,
        division: true,
      },
      order: { name: 'ASC' },
    });
  }
}