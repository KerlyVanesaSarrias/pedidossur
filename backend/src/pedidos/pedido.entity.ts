import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { Producto } from '../productos/producto.entity';

export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  ALISTADO = 'ALISTADO',
  DESPACHADO = 'DESPACHADO',
  ENTREGADO = 'ENTREGADO',
  CANCELADO = 'CANCELADO',
}

@Entity('pedidos')
export class Pedido {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ type: () => Cliente })
  @ManyToOne(() => Cliente, { eager: true, nullable: false })
  cliente: Cliente;

  @ApiProperty({ example: 'Laura Vargas', description: 'Vendedor que registró el pedido' })
  @Column()
  vendedor: string;

  @ApiProperty({ enum: EstadoPedido, example: EstadoPedido.PENDIENTE })
  @Column({ type: 'simple-enum', enum: EstadoPedido, default: EstadoPedido.PENDIENTE })
  estado: EstadoPedido;

  @ApiProperty({ example: 'Entregar antes de las 10 a. m.', required: false })
  @Column({ nullable: true })
  observaciones?: string;

  @ApiProperty({ example: 45800 })
  @Column('int')
  total: number;

  @ApiProperty()
  @CreateDateColumn()
  fecha: Date;

  @ApiProperty({ type: () => [DetallePedido] })
  @OneToMany(() => DetallePedido, (d) => d.pedido, { cascade: true, eager: true })
  detalles: DetallePedido[];
}

@Entity('detalle_pedido')
export class DetallePedido {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pedido, (p) => p.detalles, { onDelete: 'CASCADE' })
  pedido: Pedido;

  @ApiProperty({ type: () => Producto })
  @ManyToOne(() => Producto, { eager: true, nullable: false })
  producto: Producto;

  @ApiProperty({ example: 6 })
  @Column('int')
  cantidad: number;

  // Guardo el precio del momento: si mañana cambia el precio, el pedido viejo no se altera
  @ApiProperty({ example: 2600 })
  @Column('int')
  precioUnitario: number;

  @ApiProperty({ example: 15600 })
  @Column('int')
  subtotal: number;
}
