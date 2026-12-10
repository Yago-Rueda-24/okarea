import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Asesoria } from './asesoria.entity';
import { User } from '../../../users/dominio/entities/user.entity';

export type AutorRolAsesoria = 'CLIENTE' | 'ASESOR';

@Entity('armario_asesoria_mensajes')
export class AsesoriaMensaje {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Asesoria, { onDelete: 'CASCADE' })
  asesoria: Asesoria;

  // Solo se rellena cuando el autor es el cliente (autenticado por JWT);
  // el lado del asesor usa hoy una API key compartida sin usuario identificado.
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  autor?: User | null;

  @Column({ type: 'varchar' })
  autorRol: AutorRolAsesoria;

  @Column({ type: 'text' })
  contenido: string;

  @Column({ type: 'boolean', default: false })
  leidoPorCliente: boolean;

  @Column({ type: 'boolean', default: false })
  leidoPorAsesor: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
