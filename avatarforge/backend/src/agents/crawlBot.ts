import { ChatAnthropic } from '@langchain/anthropic';
import { Tool } from '@langchain/core/tools';
import { AgentExecutor, createReactAgent } from 'langchain/agents';
import { Connection, PublicKey } from '@solana/web3.js';
import { Program } from '@coral-xyz/anchor';
import { PromptTemplate } from '@langchain/core/prompts';

// Custom tool for marketplace crawl
class MarketplaceCrawlTool extends Tool {
  name = 'marketplace_crawl';
  description = 'Crawl AvatarForge marketplace for VRM avatars';
  private connection: Connection;
  private programId: PublicKey;

  constructor(connection: Connection, programId: PublicKey) {
    super();
    this.connection = connection;
    this.programId = programId;
  }

  async _call(input: string): Promise<string> {
    // Parse input for filters (e.g., 'cyberpunk elf under 1 SOL')
    const filters = this.parseInput(input);  // Implement parsing logic

    // Fetch all avatar accounts
    const accounts = await this.connection.getProgramAccounts(this.programId);
    const avatars = accounts.map(acc => {
      // Decode using Anchor
      const program = new Program({} as any, this.programId, { connection: this.connection });
      return program.account.avatar.coder.accounts.decode('Avatar', acc.account.data);
    });

    // Filter based on input
    const matches = avatars.filter(avatar =>
      // Example filter: uri contains keywords, price simulation
      avatar.uri.includes(filters.keyword) && !avatar.is_rented
    );

    return JSON.stringify(matches.map(a => ({ uri: a.uri, owner: a.owner.toString() })));
  }

  private parseInput(input: string): { keyword: string /* more */ } {
    // Simple parser; expand for production
    return { keyword: input };
  }
}

export async function crawlBot(query: string, connection: Connection, programId: PublicKey) {
  const model = new ChatAnthropic({
    modelName: "claude-3-sonnet-20240229",
    temperature: 0.1
  }) as any;
  model.getName = () => "anthropic";

  const tools = [new MarketplaceCrawlTool(connection, programId)];
  const prompt = PromptTemplate.fromTemplate("You are a helpful assistant that searches for VRM avatars in the AvatarForge marketplace.");
  const agent = await createReactAgent({
    llm: model,
    tools,
    prompt
  });
  const executor = AgentExecutor.fromAgentAndTools({ agent, tools });

  try {
    const result = await executor.invoke({ input: query });
    return result.output;
  } catch (error: any) {
    throw new Error(`Crawl failed: ${error?.message || error}`);
  }
}
