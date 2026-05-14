import { Anthropic } from "@anthropic-ai/sdk"

import { convertToMimoFormat } from "../mimo-format"

describe("convertToMimoFormat", () => {
	it("adds empty reasoning_content to assistant messages with tool calls", () => {
		const input: Anthropic.Messages.MessageParam[] = [
			{
				role: "assistant",
				content: [
					{
						type: "tool_use",
						id: "call_123",
						name: "read_file",
						input: { path: "src/index.ts" },
					},
				],
			},
		]

		const result = convertToMimoFormat(input, { forceReasoningContent: true })

		expect(result).toEqual([
			{
				role: "assistant",
				content: null,
				tool_calls: [
					{
						id: "call_123",
						type: "function",
						function: {
							name: "read_file",
							arguments: JSON.stringify({ path: "src/index.ts" }),
						},
					},
				],
				reasoning_content: "",
			},
		])
	})

	it("preserves existing reasoning_content", () => {
		const input = [
			{
				role: "assistant" as const,
				content: [
					{
						type: "tool_use" as const,
						id: "call_123",
						name: "read_file",
						input: {},
					},
				],
				reasoning_content: "Need to inspect the file.",
			},
		]

		const result = convertToMimoFormat(input as Anthropic.Messages.MessageParam[], {
			forceReasoningContent: true,
		})

		expect((result[0] as any).reasoning_content).toBe("Need to inspect the file.")
	})

	it("merges text after tool results into the last tool message", () => {
		const input: Anthropic.Messages.MessageParam[] = [
			{
				role: "user",
				content: [
					{
						type: "tool_result",
						tool_use_id: "call_123",
						content: "Tool result",
					},
					{
						type: "text",
						text: "<environment_details>Context</environment_details>",
					},
				],
			},
		]

		const result = convertToMimoFormat(input, { mergeToolResultText: true })

		expect(result).toEqual([
			{
				role: "tool",
				tool_call_id: "call_123",
				content: "Tool result\n\n<environment_details>Context</environment_details>",
			},
		])
	})
})
