import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('clientes')
export class Cliente {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '900123456-7', description: 'NIT o cédula' })
  @Column({ unique: true })
  documento: string;

  @ApiProperty({ example: 'Tienda La Esperanza' })
  @Column()
  nombre: string;

  @ApiProperty({ example: 'Marta Perdomo' })
  @Column()
  contacto: string;

  @ApiProperty({ example: '3104567890' })
  @Column()
  telefono: string;

  @ApiProperty({ example: 'Cra 5 # 12-30, barrio Quebraditas' })
  @Column()
  direccion: string;

  @ApiProperty({ example: 'Neiva' })
  @Column()
  municipio: string;
}
