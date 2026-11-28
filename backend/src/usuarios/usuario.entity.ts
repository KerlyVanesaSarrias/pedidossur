import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Rol } from '../common/rol.enum';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ unique: true })
  correo: string;

  // select: false evita que la contraseña cifrada salga en las consultas normales
  @Column({ select: false })
  clave: string;

  @Column({ type: 'simple-enum', enum: Rol })
  rol: Rol;
}
