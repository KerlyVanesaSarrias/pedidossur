import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { Producto } from '../productos/producto.entity';
import { CrearPedidoDto } from './pedido.dto';
import { DetallePedido, EstadoPedido, Pedido } from './pedido.entity';

/** Cambios de estado permitidos. Así nadie pasa un pedido de PENDIENTE a ENTREGADO de un salto. */
const TRANSICIONES: Record<EstadoPedido, EstadoPedido[]> = {
  PENDIENTE: [EstadoPedido.ALISTADO, EstadoPedido.CANCELADO],
  ALISTADO: [EstadoPedido.DESPACHADO, EstadoPedido.CANCELADO],
  DESPACHADO: [EstadoPedido.ENTREGADO],
  ENTREGADO: [],
  CANCELADO: [],
};

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido) private readonly pedidos: Repository<Pedido>,
    private readonly dataSource: DataSource,
  ) {}

  listar(estado?: EstadoPedido) {
    return this.pedidos.find({ where: estado ? { estado } : {}, order: { fecha: 'DESC', id: 'DESC' } });
  }

  async obtener(id: number) {
    const pedido = await this.pedidos.findOneBy({ id });
    if (!pedido) throw new NotFoundException(`No existe el pedido ${id}`);
    return pedido;
  }

  /**
   * Crea el pedido y descuenta el inventario dentro de una transacción:
   * si un producto no alcanza, no se guarda nada.
   */
  crear(dto: CrearPedidoDto, vendedor: string) {
    return this.dataSource.transaction(async (em) => {
      const cliente = await em.findOneBy(Cliente, { id: dto.clienteId });
      if (!cliente) throw new NotFoundException('El cliente no existe');

      const detalles: DetallePedido[] = [];
      for (const item of dto.items) {
        const producto = await em.findOneBy(Producto, { id: item.productoId, activo: true });
        if (!producto) throw new NotFoundException(`El producto ${item.productoId} no existe o está inactivo`);
        if (producto.stock < item.cantidad) {
          throw new BadRequestException(
            `No hay suficiente ${producto.nombre}: se piden ${item.cantidad} y quedan ${producto.stock}`,
          );
        }
        producto.stock -= item.cantidad;
        await em.save(producto);

        detalles.push(
          em.create(DetallePedido, {
            producto,
            cantidad: item.cantidad,
            precioUnitario: producto.precio,
            subtotal: producto.precio * item.cantidad,
          }),
        );
      }

      const pedido = em.create(Pedido, {
        cliente,
        vendedor,
        observaciones: dto.observaciones,
        detalles,
        total: detalles.reduce((suma, d) => suma + d.subtotal, 0),
      });
      const guardado = await em.save(pedido);
      return em.findOneByOrFail(Pedido, { id: guardado.id });
    });
  }

  /** Avanza el estado del pedido. Si se cancela, las unidades vuelven a bodega. */
  cambiarEstado(id: number, nuevo: EstadoPedido) {
    return this.dataSource.transaction(async (em) => {
      const pedido = await em.findOneBy(Pedido, { id });
      if (!pedido) throw new NotFoundException(`No existe el pedido ${id}`);
      if (!TRANSICIONES[pedido.estado].includes(nuevo)) {
        throw new BadRequestException(`Un pedido ${pedido.estado} no puede pasar a ${nuevo}`);
      }
      if (nuevo === EstadoPedido.CANCELADO) {
        for (const d of pedido.detalles) {
          await em.increment(Producto, { id: d.producto.id }, 'stock', d.cantidad);
        }
      }
      pedido.estado = nuevo;
      await em.save(pedido);
      return em.findOneByOrFail(Pedido, { id });
    });
  }
}
