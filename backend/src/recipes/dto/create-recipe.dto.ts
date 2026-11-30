import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsInt,
  Min,
  IsArray,
  ArrayMinSize,
  ArrayUnique,
} from 'class-validator';

export class CreateRecipeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title!: string;

  @IsInt()
  @Min(1)
  prepTimeMins!: number;
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  steps?: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  masterProductIds!: number[];
}

//@IsOptional: los pasos no son obligatorios, si no llegan no da 400
//@MaxLength(4000): limita el largo para que no manden textos gigantes