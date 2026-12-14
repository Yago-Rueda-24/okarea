import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { AsesoriaService } from './asesoria.service';
import { TypeOrmAsesoriaRepository } from '../../infraestructura/persistencia/typeorm-asesoria.repository';
import { TypeOrmAsesoriaMensajeRepository } from '../../infraestructura/persistencia/typeorm-asesoria-mensaje.repository';
import { EstadoAsesoria } from '../enums/estado-asesoria.enum';
import { Asesoria } from '../entities/asesoria.entity';
import { User } from '../../../users/dominio/entities/user.entity';
import { PrendasService } from '../../../prendas/dominio/services/prendas.service';
import { Prenda } from '../../../prendas/dominio/entities/prenda.entity';
import { OutfitsService } from '../../../outfits/dominio/services/outfits.service';
import { SseAsesoriaNotificador } from '../../infraestructura/notificaciones/sse-asesoria-notificador';

describe('AsesoriaService', () => {
  let service: AsesoriaService;
  let repository: jest.Mocked<TypeOrmAsesoriaRepository>;
  let prendasService: jest.Mocked<PrendasService>;
  let mensajeRepo: jest.Mocked<TypeOrmAsesoriaMensajeRepository>;
  let outfitsService: jest.Mocked<OutfitsService>;
  let notificador: jest.Mocked<SseAsesoriaNotificador>;

  const mockUser: User = {
    id: 'user-uuid-1',
    email: 'test@example.com',
    nombre: 'Test User',
  } as User;

  const mockAsesoria: Asesoria = {
    id: 'asesoria-uuid-1',
    user: mockUser,
    fecha: '2026-12-01',
    horaInicio: '10:00',
    horaFin: '11:00',
    motivo: 'Asesoría para renovación de temporada de invierno',
    estado: EstadoAsesoria.ACEPTADA,
    clienteListoParaCerrar: false,
    asesorListoParaCerrar: false,
    cerradaEn: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrendas: Prenda[] = [
    {
      id: 'prenda-1',
      nombre: 'Abrigo de lana',
      tipoPrenda: 'abrigo',
      fotoUrl: 'https://example.com/abrigo.jpg',
    } as any,
  ];

  beforeEach(async () => {
    const mockRepo = {
      findByFechaYHora: jest.fn(),
      findByFecha: jest.fn(),
      findByUser: jest.fn(),
      findActivaByUser: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAll: jest.fn(),
      createAndSave: jest.fn(),
      save: jest.fn(),
    };

    const mockPrendasSvc = {
      findAllByUser: jest.fn(),
    };

    const mockMensajeRepo = {
      createAndSave: jest.fn(),
      findByAsesoria: jest.fn(),
      marcarLeidosPorCliente: jest.fn(),
      marcarLeidosPorAsesor: jest.fn(),
    };

    const mockOutfitsSvc = {
      publicarPorAsesoria: jest.fn(),
      findAllByAsesoria: jest.fn(),
      crearBorradorParaAsesoria: jest.fn(),
      removeBorradorDeAsesoria: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsesoriaService,
        {
          provide: TypeOrmAsesoriaRepository,
          useValue: mockRepo,
        },
        {
          provide: PrendasService,
          useValue: mockPrendasSvc,
        },
        {
          provide: TypeOrmAsesoriaMensajeRepository,
          useValue: mockMensajeRepo,
        },
        {
          provide: OutfitsService,
          useValue: mockOutfitsSvc,
        },
        {
          provide: SseAsesoriaNotificador,
          useValue: { mensajeEnviado: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AsesoriaService>(AsesoriaService);
    repository = module.get(TypeOrmAsesoriaRepository);
    prendasService = module.get(PrendasService);
    mensajeRepo = module.get(TypeOrmAsesoriaMensajeRepository);
    outfitsService = module.get(OutfitsService);
    notificador = module.get(SseAsesoriaNotificador);
  });

  describe('calcularHoraFin', () => {
    it('debe calcular correctamente la franja de 1 hora', () => {
      expect(service.calcularHoraFin('10:00')).toBe('11:00');
      expect(service.calcularHoraFin('09:00')).toBe('10:00');
      expect(service.calcularHoraFin('16:30')).toBe('17:30');
    });
  });

  describe('obtenerDisponibilidad', () => {
    it('debe devolver todas las franjas disponibles si no hay citas registradas ese día', async () => {
      repository.findByFecha.mockResolvedValue([]);

      const result = await service.obtenerDisponibilidad('2026-12-01');

      expect(result.length).toBe(AsesoriaService.FRANJAS_LABORALES.length);
      expect(result.every((slot) => slot.disponible)).toBe(true);
      expect(result.find((slot) => slot.horaInicio === '10:00')?.horaFin).toBe(
        '11:00',
      );
    });

    it('debe marcar como no disponible la franja que ya esté reservada', async () => {
      repository.findByFecha.mockResolvedValue([mockAsesoria]);

      const result = await service.obtenerDisponibilidad('2026-12-01');

      const slot10 = result.find((slot) => slot.horaInicio === '10:00');
      const slot11 = result.find((slot) => slot.horaInicio === '11:00');

      expect(slot10?.disponible).toBe(false);
      expect(slot11?.disponible).toBe(true);
    });

    it('debe mantener disponible una franja si la cita existente fue cancelada', async () => {
      repository.findByFecha.mockResolvedValue([
        { ...mockAsesoria, estado: EstadoAsesoria.CANCELADA },
      ]);

      const result = await service.obtenerDisponibilidad('2026-12-01');

      const slot10 = result.find((slot) => slot.horaInicio === '10:00');
      expect(slot10?.disponible).toBe(true);
    });
  });

  describe('crearAsesoria', () => {
    it('debe reservar con éxito una franja libre de 1 hora', async () => {
      repository.findByFechaYHora.mockResolvedValue(null);
      repository.createAndSave.mockResolvedValue(mockAsesoria);

      const dto = {
        fecha: '2026-12-01',
        horaInicio: '10:00',
        motivo: 'Asesoría para renovación de temporada de invierno',
      };

      const result = await service.crearAsesoria(mockUser.id, dto);

      expect(repository.findByFechaYHora).toHaveBeenCalledWith(
        '2026-12-01',
        '10:00',
      );
      expect(repository.createAndSave).toHaveBeenCalledWith(mockUser.id, {
        fecha: '2026-12-01',
        horaInicio: '10:00',
        horaFin: '11:00',
        motivo: dto.motivo,
      });
      expect(result).toEqual(mockAsesoria);
    });

    it('debe lanzar ConflictException si la franja ya está reservada', async () => {
      repository.findByFechaYHora.mockResolvedValue(mockAsesoria);

      const dto = {
        fecha: '2026-12-01',
        horaInicio: '10:00',
        motivo: 'Intento de duplicar cita',
      };

      await expect(service.crearAsesoria(mockUser.id, dto)).rejects.toThrow(
        ConflictException,
      );
      expect(repository.createAndSave).not.toHaveBeenCalled();
    });

    it('debe permitir reservar si la cita previa en esa hora estaba cancelada', async () => {
      repository.findByFechaYHora.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.CANCELADA,
      });
      repository.createAndSave.mockResolvedValue(mockAsesoria);

      const dto = {
        fecha: '2026-12-01',
        horaInicio: '10:00',
        motivo: 'Nueva cita en franja liberada',
      };

      const result = await service.crearAsesoria(mockUser.id, dto);
      expect(result).toEqual(mockAsesoria);
      expect(repository.createAndSave).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el usuario ya tiene una asesoría activa', async () => {
      repository.findActivaByUser.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.EN_CURSO,
      });

      const dto = {
        fecha: '2026-12-05',
        horaInicio: '11:00',
        motivo: 'Segunda asesoría mientras la primera sigue abierta',
      };

      await expect(service.crearAsesoria(mockUser.id, dto)).rejects.toThrow(
        ConflictException,
      );
      expect(repository.findByFechaYHora).not.toHaveBeenCalled();
      expect(repository.createAndSave).not.toHaveBeenCalled();
    });
  });

  describe('obtenerMisAsesorias', () => {
    it('debe listar las asesorías del usuario', async () => {
      repository.findByUser.mockResolvedValue([mockAsesoria]);

      const result = await service.obtenerMisAsesorias(mockUser.id);

      expect(repository.findByUser).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual([mockAsesoria]);
    });
  });

  describe('cancelarAsesoria', () => {
    it('debe cancelar la asesoría si pertenece al usuario', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      repository.save.mockImplementation(async (entity) => entity);

      const result = await service.cancelarAsesoria(
        mockAsesoria.id,
        mockUser.id,
      );

      expect(result.estado).toBe(EstadoAsesoria.CANCELADA);
      expect(repository.save).toHaveBeenCalled();
    });

    it('debe lanzar NotFoundException si no existe o no es del usuario', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.cancelarAsesoria('inexistente', mockUser.id),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('admin methods', () => {
    it('obtenerTodasLasAsesorias debe listar todas las solicitudes', async () => {
      repository.findAll.mockResolvedValue([mockAsesoria]);

      const result = await service.obtenerTodasLasAsesorias();

      expect(repository.findAll).toHaveBeenCalled();
      expect(result).toEqual([mockAsesoria]);
    });

    it('obtenerAsesoriaPorId debe devolver la asesoría solicitada', async () => {
      repository.findById.mockResolvedValue(mockAsesoria);

      const result = await service.obtenerAsesoriaPorId(mockAsesoria.id);

      expect(repository.findById).toHaveBeenCalledWith(mockAsesoria.id);
      expect(result).toEqual(mockAsesoria);
    });

    it('obtenerAsesoriaPorId debe lanzar NotFoundException si no existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.obtenerAsesoriaPorId('no-existe'),
      ).rejects.toThrow(NotFoundException);
    });

    it('obtenerArmarioDeUsuario debe devolver las prendas del usuario solicitante', async () => {
      prendasService.findAllByUser.mockResolvedValue(mockPrendas);

      const result = await service.obtenerArmarioDeUsuario(mockUser.id);

      expect(prendasService.findAllByUser).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual(mockPrendas);
    });

    it('actualizarEstadoAdmin debe modificar el estado y persistir', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      repository.save.mockImplementation(async (entity) => entity);

      const result = await service.actualizarEstadoAdmin(
        mockAsesoria.id,
        EstadoAsesoria.CANCELADA,
      );

      expect(result.estado).toBe(EstadoAsesoria.CANCELADA);
      expect(repository.save).toHaveBeenCalled();
    });
  });

  describe('aceptarAsesoria', () => {
    it('debe pasar de SOLICITADA a ACEPTADA', async () => {
      repository.findById.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.SOLICITADA,
      });
      repository.save.mockImplementation(async (entity) => entity);

      const result = await service.aceptarAsesoria(mockAsesoria.id);

      expect(result.estado).toBe(EstadoAsesoria.ACEPTADA);
    });

    it('debe lanzar BadRequestException si no está SOLICITADA', async () => {
      repository.findById.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.ACEPTADA,
      });

      await expect(service.aceptarAsesoria(mockAsesoria.id)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('marcarListoParaCerrar', () => {
    it('no cierra la asesoría si solo una parte confirma', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      repository.save.mockImplementation(async (entity) => entity);

      const result = await service.marcarListoParaCerrar(
        mockAsesoria.id,
        'cliente',
        mockUser.id,
      );

      expect(result.clienteListoParaCerrar).toBe(true);
      expect(result.estado).not.toBe(EstadoAsesoria.CERRADA);
      expect(outfitsService.publicarPorAsesoria).not.toHaveBeenCalled();
    });

    it('cierra la asesoría y publica los outfits cuando ambas partes confirman', async () => {
      repository.findById.mockResolvedValue({
        ...mockAsesoria,
        clienteListoParaCerrar: true,
      });
      repository.save.mockImplementation(async (entity) => entity);

      const result = await service.marcarListoParaCerrar(
        mockAsesoria.id,
        'asesor',
      );

      expect(result.estado).toBe(EstadoAsesoria.CERRADA);
      expect(result.cerradaEn).toBeInstanceOf(Date);
      expect(outfitsService.publicarPorAsesoria).toHaveBeenCalledWith(
        mockAsesoria.id,
      );
    });

    it('debe lanzar ForbiddenException si el cliente no es el dueño', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });

      await expect(
        service.marcarListoParaCerrar(mockAsesoria.id, 'cliente', 'otro-user'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('debe lanzar BadRequestException si la asesoría no está aceptada/en curso', async () => {
      repository.findById.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.CANCELADA,
      });

      await expect(
        service.marcarListoParaCerrar(mockAsesoria.id, 'asesor'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('obtenerOutfitsDeAsesoria', () => {
    it('debe devolver los outfits de la asesoría si el usuario es el dueño', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      outfitsService.findAllByAsesoria.mockResolvedValue([{ id: 'outfit-1' } as any]);

      const result = await service.obtenerOutfitsDeAsesoria(
        mockAsesoria.id,
        mockUser.id,
      );

      expect(outfitsService.findAllByAsesoria).toHaveBeenCalledWith(mockAsesoria.id);
      expect(result).toEqual([{ id: 'outfit-1' }]);
    });

    it('debe lanzar ForbiddenException si el usuario no es el dueño', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });

      await expect(
        service.obtenerOutfitsDeAsesoria(mockAsesoria.id, 'otro-user'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('enviarMensaje / listarMensajes', () => {
    it('debe guardar el mensaje del cliente', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      mensajeRepo.createAndSave.mockResolvedValue({} as any);

      await service.enviarMensaje(mockAsesoria.id, 'cliente', 'Hola', mockUser.id);

      expect(mensajeRepo.createAndSave).toHaveBeenCalledWith(
        mockAsesoria.id,
        'CLIENTE',
        'Hola',
        mockUser.id,
      );
    });

    it('debe notificar el mensaje una vez guardado', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      mensajeRepo.createAndSave.mockResolvedValue({ id: 'msg-1' } as any);

      await service.enviarMensaje(mockAsesoria.id, 'asesor', 'Hola');

      expect(notificador.mensajeEnviado).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockAsesoria.id }),
        { id: 'msg-1' },
      );
    });

    it('un fallo al notificar no debe romper el envío', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      mensajeRepo.createAndSave.mockResolvedValue({ id: 'msg-1' } as any);
      notificador.mensajeEnviado.mockImplementation(() => {
        throw new Error('sin conexión');
      });

      await expect(
        service.enviarMensaje(mockAsesoria.id, 'asesor', 'Hola'),
      ).resolves.toEqual({ id: 'msg-1' });
    });

    it('debe rechazar mensajes si la asesoría está SOLICITADA', async () => {
      repository.findById.mockResolvedValue({
        ...mockAsesoria,
        estado: EstadoAsesoria.SOLICITADA,
      });

      await expect(
        service.enviarMensaje(mockAsesoria.id, 'asesor', 'Hola'),
      ).rejects.toThrow(BadRequestException);
    });

    it('listarMensajes marca los mensajes como leídos por el rol correspondiente', async () => {
      repository.findById.mockResolvedValue({ ...mockAsesoria });
      mensajeRepo.findByAsesoria.mockResolvedValue([]);

      await service.listarMensajes(mockAsesoria.id, 'asesor');

      expect(mensajeRepo.marcarLeidosPorAsesor).toHaveBeenCalledWith(
        mockAsesoria.id,
      );
    });
  });
});
