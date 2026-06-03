import { Injectable } from '@nestjs/common';
import { GetChallengeTool } from '../tools/get-challenge.tool';
import { GetGitStateTool } from '../tools/get-git-state.tool';
import { GetVisualizerTool } from '../tools/get-visualizer.tool';

@Injectable()
export class ToolRegistryService {
  constructor(
    private readonly getChallengeTool: GetChallengeTool,
    private readonly getGitStateTool: GetGitStateTool,
    private readonly getVisualizerTool: GetVisualizerTool,
  ) {}

  async getTools() {
    return [
      this.getChallengeTool.build(),
      this.getGitStateTool.build(),
      this.getVisualizerTool.build(),
    ];
  }
}
