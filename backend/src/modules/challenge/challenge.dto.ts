import { IsString, IsArray, IsObject, IsOptional } from 'class-validator';

export class CreateChallengeDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsString()
  @IsOptional()
  difficulty?: string;

  @IsArray()
  @IsOptional()
  capabilities?: string[];

  @IsObject()
  @IsOptional()
  starterConfig?: any;

  @IsObject()
  @IsOptional()
  evaluationRules?: any;
}

export class UpdateChallengeDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  difficulty?: string;

  @IsArray()
  @IsOptional()
  capabilities?: string[];

  @IsObject()
  @IsOptional()
  starterConfig?: any;

  @IsObject()
  @IsOptional()
  evaluationRules?: any;
}
