import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { Rol } from '../common/rol.enum';
import { Producto } from '../productos/producto.entity';
import { Usuario } from '../usuarios/usuario.entity';

/** Carga datos de prueba la primera vez que arranca la API (si la tabla de usuarios está vacía). */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly log = new Logger('Seed');

  constructor(private readonly ds: DataSource) {}

  async onApplicationBootstrap() {
    const usuarios = this.ds.getRepository(Usuario);
    if (await usuarios.count()) return;

    const clave = await bcrypt.hash('Sur2026*', 10);
    await usuarios.save([
      { nombre: 'Andrés Polanía', correo: 'gerente@pedidossur.co', clave, rol: Rol.GERENTE },
      { nombre: 'Laura Vargas', correo: 'vendedor@pedidossur.co', clave, rol: Rol.VENDEDOR },
      { nombre: 'Wilson Trujillo', correo: 'bodega@pedidossur.co', clave, rol: Rol.BODEGA },
    ]);

    await this.ds.getRepository(Producto).save([
      { codigo: 'ARR-500', nombre: 'Arroz 500 g', categoria: 'Abarrotes', precio: 2600, stock: 240, stockMinimo: 60 },
      { codigo: 'ACE-1000', nombre: 'Aceite vegetal 1000 ml', categoria: 'Abarrotes', precio: 11900, stock: 48, stockMinimo: 20 },
      { codigo: 'AZU-1000', nombre: 'Azúcar 1 kg', categoria: 'Abarrotes', precio: 4800, stock: 15, stockMinimo: 30 },
      { codigo: 'PAN-500', nombre: 'Panela 500 g', categoria: 'Abarrotes', precio: 3200, stock: 90, stockMinimo: 25 },
      { codigo: 'LEN-500', nombre: 'Lenteja 500 g', categoria: 'Granos', precio: 4100, stock: 64, stockMinimo: 20 },
      { codigo: 'FRI-500', nombre: 'Fríjol bola roja 500 g', categoria: 'Granos', precio: 6900, stock: 8, stockMinimo: 20 },
      { codigo: 'CAF-250', nombre: 'Café molido 250 g', categoria: 'Bebidas', precio: 9800, stock: 55, stockMinimo: 15 },
      { codigo: 'DET-1000', nombre: 'Detergente en polvo 1 kg', categoria: 'Aseo', precio: 8700, stock: 36, stockMinimo: 12 },
      { codigo: 'JAB-300', nombre: 'Jabón de loza 300 g', categoria: 'Aseo', precio: 2900, stock: 120, stockMinimo: 40 },
      { codigo: 'PH-4', nombre: 'Papel higiénico x4', categoria: 'Aseo', precio: 5600, stock: 22, stockMinimo: 25 },
    ]);

    await this.ds.getRepository(Cliente).save([
      { documento: '12134567', nombre: 'Tienda La Esperanza', contacto: 'Marta Perdomo', telefono: '3104567890', direccion: 'Cra 5 # 12-30, Quebraditas', municipio: 'Neiva' },
      { documento: '900456123-1', nombre: 'Minimercado El Vecino', contacto: 'Jorge Cabrera', telefono: '3157778899', direccion: 'Calle 8 # 4-15', municipio: 'Campoalegre' },
      { documento: '36178900', nombre: 'Restaurante Doña Chepa', contacto: 'Josefa Rojas', telefono: '3209981122', direccion: 'Av. La Toma # 21-05', municipio: 'Neiva' },
      { documento: '901222333-4', nombre: 'Autoservicio Rivera', contacto: 'Camilo Ospina', telefono: '3186654433', direccion: 'Calle 3 # 2-40', municipio: 'Rivera' },
    ]);

    this.log.log('Datos de prueba cargados (clave de los tres usuarios: Sur2026*)');
  }
}
