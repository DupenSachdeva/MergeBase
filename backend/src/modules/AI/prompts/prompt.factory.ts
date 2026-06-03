import { Injectable } from '@nestjs/common';
import { BASE_PROMPT } from './base.prompt';
import { DEVOPS_PROMPT } from './devops.prompt';
import { GIT_PROMPT } from './git.prompt';

@Injectable()
export class PromptFactory {
  build(capabilities: string[]) {
    let prompt = BASE_PROMPT;

    if (capabilities.includes('GIT')) {
      prompt += `\n${GIT_PROMPT}`;
    }

    if (capabilities.includes('DEVOPS')) {
      prompt += `\n${DEVOPS_PROMPT}`;
    }

    return prompt;
  }
}
