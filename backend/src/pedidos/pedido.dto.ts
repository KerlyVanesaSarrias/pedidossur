import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsEnum, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { EstadoPedido } from './pedido.entity';

export class ItemPedidoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  productoId: number;

  @ApiProperty({ example: 6 })
  @IsInt()
  @Min(1, { message: 'La cantidad mínima es 1' })
  cantidad: number;
}

export class CrearPedidoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  clienteId: number;

  @ApiProperty({ type: [ItemPedidoDto] })
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  @ArrayMinSize(1, { message: 'El pedido debe tener al menos un producto' })
  items: ItemPedidoDto[];

  @ApiPropertyOptional({ example: 'Entregar antes de las 10 a. m.' })
  @IsOptional()
  @IsString()
  observaciones?: string;
}

export class CambiarEstadoDto {
  @ApiProperty({ enum: EstadoPedido, example: EstadoPedido.ALISTADO })
  @IsEnum(EstadoPedido, { message: 'Estado no válido' })
  estado: EstadoPedido;
}
