import { IsString } from 'class-validator';

export class StartChallengeDto {
  @IsString()
  challengeId!: string;
}

export class SubmitChallengeDto {
  @IsString()
  sessionId!: string;
}
