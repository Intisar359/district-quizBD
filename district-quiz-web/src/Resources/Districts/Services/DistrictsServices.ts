import { z } from 'zod';
import { getAxios } from '@/config/axios-config';
import { DistrictsApi } from '../API/DistrictsApi';

export const districtSchema = z.object({
  id: z.string(),
  name: z.string(),
  division: z.string(),
});

const districtListSchema = z.array(districtSchema);

export type DistrictInfo = z.infer<typeof districtSchema>;

export const DistrictsServices = {
  async getAll(): Promise<DistrictInfo[]> {
    const res = await getAxios(false).get(DistrictsApi.ALL);
    return districtListSchema.parse(res.data);
  },
};