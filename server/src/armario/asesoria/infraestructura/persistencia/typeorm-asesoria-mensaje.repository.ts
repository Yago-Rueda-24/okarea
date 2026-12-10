import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AsesoriaMensaje, AutorRolAsesoria } from '../../dominio/entities/asesoria-mensaje.entity';

@Injectable()
export class TypeOrmAsesoriaMensajeRepository {
  constructor(
    @InjectRepository(AsesoriaMensaje)
    private readonly mensajeRepo: Repository<AsesoriaMensaje>,
  ) {}

  async createAndSave(
    asesoriaId: string,
    autorRol: AutorRolAsesoria,
    contenido: string,
    autorId?: string,
  ): Promise<AsesoriaMensaje> {
    const mensaje = this.mensajeRepo.create({
      asesoria: { id: asesoriaId } as any,
      autor: autorId ? ({ id: autorId } as any) : null,
      autorRol,
      contenido,
      leidoPorCliente: autorRol === 'CLIENTE',
      leidoPorAsesor: autorRol === 'ASESOR',
    });
    return this.mensajeRepo.save(mensaje);
  }

  async findByAsesoria(asesoriaId: string): Promise<AsesoriaMensaje[]> {
    return this.mensajeRepo.find({
      where: { asesoria: { id: asesoriaId } },
      order: { createdAt: 'ASC' },
    });
  }

  async marcarLeidosPorCliente(asesoriaId: string): Promise<void> {
    await this.mensajeRepo.update(
      { asesoria: { id: asesoriaId } },
      { leidoPorCliente: true },
    );
  }

  async marcarLeidosPorAsesor(asesoriaId: string): Promise<void> {
    await this.mensajeRepo.update(
      { asesoria: { id: asesoriaId } },
      { leidoPorAsesor: true },
    );
  }
}
