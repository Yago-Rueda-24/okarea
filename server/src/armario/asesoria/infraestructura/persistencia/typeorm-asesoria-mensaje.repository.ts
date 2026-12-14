import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AsesoriaMensaje, AutorRolAsesoria } from '../../dominio/entities/asesoria-mensaje.entity';
import { EstadoAsesoria } from '../../dominio/enums/estado-asesoria.enum';

export interface NoLeidos {
  asesoriaId: string;
  total: number;
}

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

  async contarNoLeidosPorCliente(userId: string): Promise<NoLeidos[]> {
    return this.contarNoLeidos(
      this.mensajeRepo
        .createQueryBuilder('mensaje')
        .innerJoin('mensaje.asesoria', 'asesoria')
        .innerJoin('asesoria.user', 'user')
        .where('mensaje.leidoPorCliente = :leido', { leido: false })
        .andWhere('user.id = :userId', { userId }),
    );
  }

  async contarNoLeidosPorAsesor(): Promise<NoLeidos[]> {
    return this.contarNoLeidos(
      this.mensajeRepo
        .createQueryBuilder('mensaje')
        .innerJoin('mensaje.asesoria', 'asesoria')
        .where('mensaje.leidoPorAsesor = :leido', { leido: false }),
    );
  }

  private async contarNoLeidos(
    query: SelectQueryBuilder<AsesoriaMensaje>,
  ): Promise<NoLeidos[]> {
    // Solo cuentan las asesorías con chat abierto: en las demás no habría
    // forma de marcar los mensajes como leídos.
    const filas = await query
      .andWhere('asesoria.estado IN (:...abiertas)', {
        abiertas: [EstadoAsesoria.ACEPTADA, EstadoAsesoria.EN_CURSO],
      })
      .select('asesoria.id', 'asesoriaId')
      .addSelect('COUNT(mensaje.id)', 'total')
      .groupBy('asesoria.id')
      .getRawMany<{ asesoriaId: string; total: string }>();

    return filas.map((f) => ({
      asesoriaId: f.asesoriaId,
      total: Number(f.total),
    }));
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
