import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Matches, Max, Min } from 'class-validator';

export class AnswerDto {
  @ApiProperty({ example: 1, minimum: 1, maximum: 10 })
  @IsInt()
  @Min(1)
  @Max(10)
  round: number;

  @ApiProperty({ example: 'd14' })
  @Matches(/^d(0[1-9]|[1-5][0-9]|6[0-4])$/)
  districtId: string;
}