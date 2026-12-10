import type { ExtensionAPI, ToolDefinition } from "@earendil-works/pi-coding-agent";
import type { TSchema } from "typebox";

import { registerAssignIssueTool } from "./assign-issue.ts";
import { registerBulkIssueOperationsTool } from "./bulk-issues.ts";
import { registerCloseIssueTool } from "./close-issue.ts";
import { registerCommentIssueTool, registerDeleteCommentTool, registerUpdateCommentTool } from "./comment-issue.ts";
import { registerCreateIssueTool } from "./create-issue.ts";
import { registerDeleteIssueTool } from "./delete-issue.ts";
import { registerListIssueDevelopmentLinksTool } from "./development-links.ts";
import { registerGetIssueTool } from "./get-issue.ts";
import { registerIssueCommentReadTools } from "./issue-comments.ts";
import { registerListIssueTemplatesTool } from "./issue-templates.ts";
import { registerListIssueTypesTool } from "./issue-types.ts";
import { registerIssueDependencyTools } from "./issue-dependencies.ts";
import { registerListIssueTimelineTool } from "./issue-timeline.ts";
import { registerLabelIssueTool } from "./label-issue.ts";
import { registerListAssigneesTool } from "./list-assignees.ts";
import { registerListIssuesTool } from "./list-issues.ts";
import { registerListLabelsTool } from "./list-labels.ts";
import { registerListMilestonesTool } from "./list-milestones.ts";
import { registerManageLabelTool } from "./manage-label.ts";
import { registerManageMilestoneTool } from "./manage-milestone.ts";
import { registerGetOverviewTool } from "./overview.ts";
import { registerProjectItemMaintenanceTools } from "./project-item-maintenance.ts";
import { registerProjectItemTools } from "./project-items.ts";
import { registerProjectTools } from "./projects.ts";
import { registerRelatedIssueTools } from "./related-issues.ts";
import { registerReopenIssueTool } from "./reopen-issue.ts";
import { registerSubIssueTools } from "./sub-issue.ts";
import { registerSyncIssuesTool } from "./sync-issues.ts";
import { registerUpdateIssueTool } from "./update-issue.ts";
import { ISSUEME_OUTPUT_SCHEMA, issueMeResultPolicyPromptGuideline, type IssueMeToolRegistrationOptions } from "./runtime.ts";

export function registerIssueMeTools(pi: ExtensionAPI, options: IssueMeToolRegistrationOptions = {}) {
	const piWithResultPolicy = withIssueMeResultPolicyPrompt(pi);
	registerSyncIssuesTool(piWithResultPolicy, options);
	registerGetOverviewTool(piWithResultPolicy, options);
	registerListIssuesTool(piWithResultPolicy, options);
	registerListLabelsTool(piWithResultPolicy, options);
	registerListMilestonesTool(piWithResultPolicy, options);
	registerListAssigneesTool(piWithResultPolicy, options);
	registerListIssueTypesTool(piWithResultPolicy, options);
	registerListIssueTemplatesTool(piWithResultPolicy, options);
	registerProjectTools(piWithResultPolicy, options);
	registerProjectItemTools(piWithResultPolicy, options);
	registerProjectItemMaintenanceTools(piWithResultPolicy, options);
	registerManageLabelTool(piWithResultPolicy, options);
	registerManageMilestoneTool(piWithResultPolicy, options);
	registerCreateIssueTool(piWithResultPolicy, options);
	registerSubIssueTools(piWithResultPolicy, options);
	registerListIssueDevelopmentLinksTool(piWithResultPolicy, options);
	registerListIssueTimelineTool(piWithResultPolicy, options);
	registerIssueDependencyTools(piWithResultPolicy, options);
	registerRelatedIssueTools(piWithResultPolicy, options);
	registerGetIssueTool(piWithResultPolicy, options);
	registerUpdateIssueTool(piWithResultPolicy, options);
	registerCommentIssueTool(piWithResultPolicy, options);
	registerUpdateCommentTool(piWithResultPolicy, options);
	registerDeleteCommentTool(piWithResultPolicy, options);
	registerIssueCommentReadTools(piWithResultPolicy, options);
	registerAssignIssueTool(piWithResultPolicy, options);
	registerLabelIssueTool(piWithResultPolicy, options);
	registerReopenIssueTool(piWithResultPolicy, options);
	registerCloseIssueTool(piWithResultPolicy, options);
	registerDeleteIssueTool(piWithResultPolicy, options);
	registerBulkIssueOperationsTool(piWithResultPolicy, options);
}

function withIssueMeResultPolicyPrompt(pi: ExtensionAPI): ExtensionAPI {
	function registerToolWithResultPolicy<TParams extends TSchema, TDetails = unknown, TState = unknown>(tool: ToolDefinition<TParams, TDetails, TState>) {
		pi.registerTool<TParams, TDetails, TState>(withResultPolicyGuideline(tool));
	}

	return new Proxy(pi, {
		get(target, property, receiver) {
			if (property === "registerTool") return registerToolWithResultPolicy;
			return Reflect.get(target, property, receiver);
		},
	});
}

function withResultPolicyGuideline<TParams extends TSchema, TDetails, TState>(
	tool: ToolDefinition<TParams, TDetails, TState>,
): ToolDefinition<TParams, TDetails, TState> {
	const withGuideline = {
		...tool,
		promptGuidelines: [
			...(tool.promptGuidelines ?? []),
			issueMeResultPolicyPromptGuideline(tool.name),
		],
	};
	// Assigned, not spread: Pi versions before structured results do not type the field.
	return Object.assign(withGuideline, { outputSchema: ISSUEME_OUTPUT_SCHEMA });
}
