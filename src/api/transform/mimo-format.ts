import OpenAI from "openai"
import { Anthropic } from "@anthropic-ai/sdk"

import { convertToR1Format } from "./r1-format"

type Message = OpenAI.Chat.ChatCompletionMessageParam
type AnthropicMessage = Anthropic.Messages.MessageParam

export type MimoAssistantMessage = OpenAI.Chat.ChatCompletionAssistantMessageParam & {
	reasoning_content?: string
}

export function convertToMimoFormat(
	messages: AnthropicMessage[],
	options?: { mergeToolResultText?: boolean; forceReasoningContent?: boolean },
): Message[] {
	const convertedMessages = convertToR1Format(messages, {
		mergeToolResultText: options?.mergeToolResultText,
	})

	if (!options?.forceReasoningContent) {
		return convertedMessages
	}

	return convertedMessages.map((message) => {
		if (message.role !== "assistant" || !(message as MimoAssistantMessage).tool_calls) {
			return message
		}

		const assistantMessage = message as MimoAssistantMessage
		return {
			...assistantMessage,
			reasoning_content: assistantMessage.reasoning_content ?? "",
		}
	})
}
