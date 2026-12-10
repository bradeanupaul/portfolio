export { ARGUMENT_CATALOG, selectArguments } from "./arguments";
export { outreachCacheKey } from "./cache";
export { buildOutreachContext, resolveWebsiteStatus } from "./context";
export {
  buildAiOutreachPrompt,
  generateFallbackOutreach,
  prepareOutreach,
  postProcessAiOutreach,
} from "./generate";
export {
  OUTREACH_SYSTEM_PROMPT,
  OUTREACH_SYSTEM_PROMPT_VERSION,
} from "./prompt";
export { generateDeterministicMessage } from "./templates";
export type {
  Addressing,
  ArgumentId,
  MessageLength,
  MessageTone,
  MessageType,
  OutreachChannel,
  OutreachContext,
  OutreachSettings,
  WebsiteStatus,
} from "./types";
export {
  DEFAULT_OUTREACH_SETTINGS,
  DEMO_BY_INDUSTRY,
  PORTFOLIO_DEMOS,
  PORTFOLIO_URL,
  WORD_TARGETS,
} from "./types";
export type { PortfolioDemo } from "./types";
export { validateOutreachMessage } from "./validate";
