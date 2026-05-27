export const getInitials = (name) => {
  if (!name) return "U";
  const nameParts = name.split(" ").filter(Boolean);
  if (nameParts.length === 1) {
    return nameParts[0][0].toUpperCase();
  }
  const firstInitial = nameParts[0][0].toUpperCase();
  const lastInitial = nameParts[nameParts.length - 1][0].toUpperCase();
  return `${firstInitial}${lastInitial}`;
};

export const isValidUrl = (meetingLink) => {
  try {
    new URL(meetingLink);
    return true;
  } catch (error) {
    return false;
  }
};

export const extractNameFromEmail = (email) => {
  if (!email || typeof email !== "string")
    return { firstName: "", lastName: "" };

  const username = email.split("@")[0];

  const nameParts = username.split(/[\\._-]/).filter(Boolean);

  const firstName = nameParts[0]
    ? nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1)
    : "";
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

  return {
    firstName,
    lastName: lastName
      ? lastName.charAt(0).toUpperCase() + lastName.slice(1)
      : "",
  };
};
