// chat validation to take character between 1-250 character
export const validateMessage = (message) => {
  const trimmedMessage = message.trim();

  if (trimmedMessage.length < 1) {
    return "Message must be at least 1 character long.";
  } else if (trimmedMessage.length > 250) {
    return "Message cannot exceed 250 characters.";
  }

  return "";
};
