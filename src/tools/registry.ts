import { jsonYamlTool } from './jsonYamlConverter';
import { jwtDecoderTool } from './jwtDecoder';
import { regexTesterTool } from './regexTester';
import { base64UrlTool } from './base64UrlEncoder';
import { cronParserTool } from './cronParser';
import type { ToolCategory, ToolDefinition } from './types';

export const TOOL_CATEGORIES: ToolCategory[] = ['Data', 'Security', 'DevOps', 'APIs'];

/**
 * Plugin-style Tool Registry for Setu Engineering.
 * To add a new tool, create one self-contained ToolDefinition file under src/tools/
 * and register it in this array.
 */
export const TOOL_REGISTRY: ToolDefinition[] = [
  jsonYamlTool,
  jwtDecoderTool,
  regexTesterTool,
  base64UrlTool,
  cronParserTool,
];

export function getToolBySlug(slug: string | undefined): ToolDefinition | undefined {
  if (!slug) return undefined;
  return TOOL_REGISTRY.find((tool) => tool.slug === slug);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  const explicit = tool.relatedSlugs
    .map((slug) => TOOL_REGISTRY.find((candidate) => candidate.slug === slug))
    .filter((candidate): candidate is ToolDefinition => Boolean(candidate && candidate.slug !== tool.slug));

  if (explicit.length >= 2) {
    return explicit.slice(0, 3);
  }

  const fallback = TOOL_REGISTRY.filter(
    (candidate) =>
      candidate.slug !== tool.slug && !explicit.some((e) => e.slug === candidate.slug)
  );
  return [...explicit, ...fallback].slice(0, 3);
}
