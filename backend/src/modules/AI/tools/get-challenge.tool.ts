import { Injectable } from '@nestjs/common';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { ChallengeService } from '@/modules/challenge/challenge.service';

@Injectable()
export class GetChallengeTool {
  constructor(private readonly challengeService: ChallengeService) {}

  build() {
    return tool(
      async ({ challengeId }) => {
        try {
          const challenge = await this.challengeService.findById(challengeId);

          return `
Title:
${challenge.title}

Description:
${challenge.description}

Difficulty:
${challenge.difficulty}

Capabilities:
${challenge.capabilities.join(', ')}
`;
        } catch {
          return 'Challenge not found';
        }
      },
      {
        name: 'get_challenge',
        description: 'Get challenge details by challenge id.',
        schema: z.object({
          challengeId: z.string(),
        }),
      },
    );
  }
}
