import { Controller, Get, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { Producto } from '../productos/producto.entity';
import { EstadoPedido, Pedido } from '../pedidos/pedido.entity';

@ApiTags('reportes')
@ApiBearerAuth()
@Controller('reportes')
class ReportesController {
  constructor(private readonly ds: DataSource) {}

  @Get('resumen')
  @ApiOperation({ summary: 'Indicadores para la pantalla de inicio' })
  @ApiOkResponse({ description: 'Totales de pedidos, ventas y productos por agotarse' })
  async resumen() {
    const pedidos = await this.ds.getRepository(Pedido).find();
    const productos = await this.ds.getRepository(Producto).findBy({ activo: true });

    const vigentes = pedidos.filter((p) => p.estado !== EstadoPedido.CANCELADO);
    const porEstado = Object.values(EstadoPedido).reduce(
      (acc, e) => ({ ...acc, [e]: pedidos.filter((p) => p.estado === e).length }),
      {} as Record<EstadoPedido, number>,
    );
    const bajoStock = productos
      .filter((p) => p.stock <= p.stockMinimo)
      .sort((a, b) => a.stock - b.stock)
      .map(({ id, codigo, nombre, stock, stockMinimo }) => ({ id, codigo, nombre, stock, stockMinimo }));

    return {
      totalPedidos: pedidos.length,
      ventas: vigentes.reduce((s, p) => s + p.total, 0),
      porEstado,
      productosActivos: productos.length,
      bajoStock,
    };
  }
}

@Module({ controllers: [ReportesController] })
export class ReportesModule {}
