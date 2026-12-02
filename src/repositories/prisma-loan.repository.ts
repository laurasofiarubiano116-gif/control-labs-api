import { Prisma, PrismaClient } from '@prisma/client';
import { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanRepository,
  LoanStatus
} from './loan.repository';

export class PrismaLoanRepository implements LoanRepository {
  constructor(private readonly database: PrismaClient) {}

  private toDomain(row: {
    id: bigint;
    roomId: string;
    instructorId: string;
    guardaId: string;
    numeroPc: number;
    estado: string;
    createdAt: Date;
    acceptedAt: Date | null;
  }): Loan {
    return {
      id: row.id.toString(),
      roomId: row.roomId,
      instructorId: row.instructorId,
      guardaId: row.guardaId,
      numeroPc: row.numeroPc,
      estado: row.estado as LoanStatus,
      createdAt: row.createdAt.toISOString(),
      acceptedAt: row.acceptedAt?.toISOString() ?? null
    };
  }

  private translatePersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003' || error.code === 'P2004') {
        throw new DomainError(
          'VALIDATION_ERROR',
          'Los datos del préstamo incumplen una restricción de la base de datos.'
        );
      }
    }
    throw error;
  }

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    try {
      const row = await this.database.loan.create({ data: input });
      return this.toDomain(row);
    } catch (error) {
      return this.translatePersistenceError(error);
    }
  }

  public async findAll(filters: LoanFilters = {}): Promise<Loan[]> {
    const rows = await this.database.loan.findMany({
      where: filters.roomId ? { roomId: filters.roomId } : undefined,
      orderBy: { createdAt: 'desc' }
    });
    return rows.map((row) => this.toDomain(row));
  }

  public async findById(id: string): Promise<Loan | null> {
    const row = await this.database.loan.findUnique({ where: { id: BigInt(id) } });
    return row ? this.toDomain(row) : null;
  }

  public async updateStatus(
    id: string,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const updated = await this.database.loan.updateMany({
      where: { id: BigInt(id), estado: expectedStatus },
      data: {
        estado: status,
        acceptedAt: status === 'APROBADO_Y_FIRMADO' ? new Date() : null
      }
    });

    if (updated.count === 0) return null;
    return this.findById(id);
  }
}
