import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ModerateRecipeDto {
  @IsIn(['approved', 'rejected'])
  moderationStatus!: 'approved' | 'rejected';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  feedback?: string;
}

//moderationStatus: solo acepta approved o rejected (lo que ya había)
//feedback: las sugerencias del admin, opcionales y de máximo 500 caracteres