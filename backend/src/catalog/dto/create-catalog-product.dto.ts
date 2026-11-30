import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCatalogProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  productName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category!: string;

  @IsInt()
  @Min(1)
  @Max(3650)
  avgShelfLifeDays!: number;
}

//este DTO describe lo que debe llegar al crear un producto del catálogo
//productName y category: texto no vacío (los máximos son los mismos de la entidad)
//avgShelfLifeDays: entero entre 1 y 3650 días (10 años), la vida útil promedio