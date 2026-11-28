import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CrearClienteDto {
  @ApiProperty({ example: '900123456-7' })
  @IsString()
  @IsNotEmpty()
  documento: string;

  @ApiProperty({ example: 'Minimercado El Vecino' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Jorge Cabrera' })
  @IsString()
  @IsNotEmpty()
  contacto: string;

  @ApiProperty({ example: '3157778899' })
  @Matches(/^\d{7,10}$/, { message: 'El teléfono debe tener entre 7 y 10 dígitos' })
  telefono: string;

  @ApiProperty({ example: 'Calle 8 # 4-15' })
  @IsString()
  @IsNotEmpty()
  direccion: string;

  @ApiProperty({ example: 'Campoalegre' })
  @IsString()
  @IsNotEmpty()
  municipio: string;
}

export class ActualizarClienteDto extends PartialType(CrearClienteDto) {}
