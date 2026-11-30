import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MasterCatalogEntity } from '../entities/master-catalog.entity';
import { CreateCatalogProductDto } from './dto/create-catalog-product.dto';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(MasterCatalogEntity)
    private readonly catalogRepository: Repository<MasterCatalogEntity>,
  ) {}

  findAll(): Promise<MasterCatalogEntity[]> {
    return this.catalogRepository.find({
      order: { category: 'ASC', productName: 'ASC' },
    });
  }

  // NUEVO: crea un producto en el catálogo maestro
  async create(dto: CreateCatalogProductDto): Promise<MasterCatalogEntity> {
    const productName = dto.productName.trim();

    // no se puede repetir el nombre (sin importar mayúsculas)
    const duplicated = await this.catalogRepository
      .createQueryBuilder('product')
      .where('LOWER(product.productName) = LOWER(:productName)', { productName })
      .getOne();
    if (duplicated) {
      throw new ConflictException('Ese producto ya existe en el catálogo');
    }

    return this.catalogRepository.save(
      this.catalogRepository.create({
        productName,
        category: dto.category.trim(),
        avgShelfLifeDays: dto.avgShelfLifeDays,
      }),
    );
  }
}

//LOWER --> compara sin importar mayúsculas: "Zanahoria" y "zanahoria" cuentan como el mismo
//trim() quita espacios sobrantes al inicio y al final antes de guardar
//save(create) --> create arma el objeto, save lo guarda en la base de datos