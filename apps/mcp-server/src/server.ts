import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { askGroundedCompanion } from "@academy/ai";
import {
  getCheckById,
  getCitationById,
  getModuleBySlug,
  getProvenanceById,
  journey,
  modules
} from "@academy/content";
import {
  AskCompanionInputSchema,
  GetModuleInputSchema,
  GetProvenanceInputSchema,
  ListJourneysInputSchema,
  MCP_CONTRACT_VERSION,
  RecommendNextInputSchema,
  StartActivityInputSchema,
  SubmitCheckInputSchema
} from "@academy/contracts";
import {
  evaluateKnowledgeCheck,
  getChallengeBridgeContract,
  recommendNextStep
} from "@academy/learning-engine";
import { z } from "zod";
import { ACADEMY_UI_RESOURCES, loadMcpUiHtml } from "@academy/mcp-ui";
export { authorizeMcpHttpRequest, isLoopbackAddress } from "./auth.js";

export function createAcademyMcpServer(): McpServer {
  const server = new McpServer({
    name: "cosmic-galaxy-academy",
    version: MCP_CONTRACT_VERSION
  });

  // 1. Read-only: List journeys & modules
  server.tool(
    "academy_list_journeys",
    "Discover the Cosmic Galaxy Academy journey, Challenge-ready MVP modules, and staged Phase 2 modules (read-only).",
    ListJourneysInputSchema.shape,
    async ({ includeStaged }) => {
      const filteredModules = includeStaged
        ? modules
        : modules.filter((m) => m.status === "mvp_ready");
      const payload = {
        contractVersion: MCP_CONTRACT_VERSION,
        journey,
        modules: filteredModules.map((m) => ({
          slug: m.slug,
          order: m.order,
          title: m.title,
          subtitle: m.subtitle,
          status: m.status,
          challengeRelevant: m.challengeRelevant,
          activityType: m.activityType
        }))
      };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        structuredContent: payload
      };
    }
  );

  // 2. Read-only: Get module at requested depth
  server.tool(
    "academy_get_module",
    "Retrieve reviewed lesson content, learning objectives, and guided prompts for a module at Discover, Understand, or Investigate depth (read-only).",
    GetModuleInputSchema.shape,
    async ({ moduleSlug, depth }) => {
      const mod = getModuleBySlug(moduleSlug);
      if (!mod) {
        return {
          isError: true,
          content: [{ type: "text", text: `Module not found: ${moduleSlug}` }]
        };
      }
      const citations = mod.citationIds
        .map((id) => getCitationById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      const payload = {
        contractVersion: MCP_CONTRACT_VERSION,
        id: mod.id,
        slug: mod.slug,
        title: mod.title,
        status: mod.status,
        depth,
        learningObjectives: mod.learningObjectives,
        content: mod.depths[depth],
        citations
      };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        structuredContent: payload
      };
    }
  );

  // 3. Read-only: Get media provenance & limits
  server.tool(
    "academy_get_provenance",
    "Retrieve verified astronomical observation provenance, filters, licence, known artefacts, and unsupported inferences (read-only).",
    GetProvenanceInputSchema.shape,
    async ({ assetId }) => {
      const asset = getProvenanceById(assetId);
      if (!asset) {
        return {
          isError: true,
          content: [{ type: "text", text: `Media provenance not found: ${assetId}` }]
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(asset, null, 2) }],
        structuredContent: asset,
        _meta: { ui: { resourceUri: "ui://academy/observation-explorer" } }
      };
    }
  );

  // 4. Read-only: Grounded AI Learning Companion
  server.tool(
    "academy_ask_companion",
    "Ask the grounded AI learning companion a question in the context of a Galaxy Academy module. Uses deterministic fallback unless external AI consent is granted.",
    AskCompanionInputSchema.shape,
    async (args) => {
      const response = await askGroundedCompanion(args);
      return {
        content: [{ type: "text", text: response.answer }],
        structuredContent: response
      };
    }
  );

  // 5. Read-only: Adaptive next-step recommendation
  server.tool(
    "academy_recommend_next",
    "Get a transparent, optional adaptive next-step recommendation grounded in reviewed curriculum state (read-only).",
    RecommendNextInputSchema.shape,
    async (args) => {
      const rec = recommendNextStep(args);
      return {
        content: [{ type: "text", text: JSON.stringify(rec, null, 2) }],
        structuredContent: { ...rec }
      };
    }
  );

  // 6. Bounded activity tool: Start or resume an activity
  server.tool(
    "academy_start_activity",
    "Start or resume an interactive Academy learning activity (e.g., Galaxy Drawing Studio or NGC 1300 Observation Explorer).",
    StartActivityInputSchema.shape,
    async ({ moduleSlug, mode, confirmIntent }) => {
      if (!confirmIntent) {
        return {
          isError: true,
          content: [{ type: "text", text: "Explicit learner intent is required to start an activity." }]
        };
      }
      const mod = getModuleBySlug(moduleSlug);
      if (!mod) {
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown module: ${moduleSlug}` }]
        };
      }
      const resourceUri =
        mod.activityType === "galaxy_drawing_studio"
          ? "ui://academy/galaxy-studio"
          : mod.activityType === "observation_explorer" || mod.activityType === "evidence_separator"
            ? "ui://academy/observation-explorer"
            : "ui://academy/journey";
      const payload = {
        moduleSlug: mod.slug,
        title: mod.title,
        mode,
        resourceUri
      };
      return {
        content: [{ type: "text", text: `Started ${mod.title} in ${mode} mode.` }],
        structuredContent: payload,
        _meta: { ui: { resourceUri } }
      };
    }
  );

  // 7. Bounded formative check tool: Submit check response (never Challenge scoring)
  server.tool(
    "academy_submit_check",
    "Submit a learner-requested formative knowledge check response for evidence-based explanatory feedback. Never affects Challenge scoring.",
    SubmitCheckInputSchema.shape,
    async ({ checkId, selectedOptionId, uncertaintyNote, confirmIntent }) => {
      if (!confirmIntent) {
        return {
          isError: true,
          content: [{ type: "text", text: "Explicit learner intent is required to submit a formative check." }]
        };
      }
      const check = getCheckById(checkId);
      if (!check) {
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown check: ${checkId}` }]
        };
      }
      const result = evaluateKnowledgeCheck({ checkId, selectedOptionId, uncertaintyNote });
      return {
        content: [{ type: "text", text: result.feedback }],
        structuredContent: { ...result },
        _meta: { ui: { resourceUri: "ui://academy/knowledge-check" } }
      };
    }
  );

  // 8. Read-only: Optional Cosmic Galaxy Challenge learning bridge (#16)
  server.tool(
    "academy_get_challenge_bridge",
    "Retrieve the optional, non-gated learning bridge for Cosmic Galaxy Challenge Mission 001 (read-only).",
    { missionId: z.string().optional().default("mission-001") },
    async ({ missionId }) => {
      try {
        const bridge = getChallengeBridgeContract(missionId);
        return {
          content: [{ type: "text", text: JSON.stringify(bridge, null, 2) }],
          structuredContent: { ...bridge }
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : "Invalid missionId" }]
        };
      }
    }
  );

  // Register the 4 MCP Apps ui:// resources
  for (const res of ACADEMY_UI_RESOURCES) {
    server.resource(
      res.name,
      res.uri,
      { description: res.description, mimeType: RESOURCE_MIME_TYPE },
      async () => ({
        contents: [
          {
            uri: res.uri,
            mimeType: RESOURCE_MIME_TYPE,
            text: loadMcpUiHtml(res.uri)
          }
        ]
      })
    );
  }

  // Register JSON curriculum resource
  server.resource(
    "Academy Curriculum v1",
    "academy://curriculum/v1/journey",
    { description: "Reviewed Cosmic Galaxy Academy curriculum catalog", mimeType: "application/json" },
    async () => ({
      contents: [
        {
          uri: "academy://curriculum/v1/journey",
          mimeType: "application/json",
          text: JSON.stringify({ journey, modules }, null, 2)
        }
      ]
    })
  );

  return server;
}
