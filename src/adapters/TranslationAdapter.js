// Adapter to transform the translation API response into the expected format
export const transformTranslationResponse = (data) => {
  if (!Array.isArray(data)) {
    return [];
  }

  return data.flatMap(item => [
    {
      message: item.input_text,
      sender: "You",
      chatId: item.page,
      messageId: `${item.id}-input`,
      id: item.id * 2 - 1, // Ensure input comes before output while preserving order
      isLastMessage: false,
      status: item.status
    },
    {
      message: item.output_text,
      sender: "Assistant",
      chatId: item.page,
      messageId: `${item.id}-output`,
      id: item.id * 2, // Ensure output comes after input while preserving order
      isLastMessage: false,
      status: item.status
    }
  ]);
};

export const formatMessagesForDisplay = (transformedData) => {
  return transformedData.flatMap(item => [
    {
      message: item.message,
      sender: item.sender,
      chatId: item.chatId,
      messageId: item.messageId,
      id: item.id, // Preserve the ID for sorting
      isLastMessage: item.isLastMessage,
      status: item.status
    }
  ]);
};
