import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('districts')
export class District {
  @PrimaryColumn({ type: 'varchar', length: 3 })
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  division: string;
}