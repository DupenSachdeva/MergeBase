import { IsString, IsOptional } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  challengeId!: string;
}

export class UpdateSessionDto {
  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  containerId?: string;
}
