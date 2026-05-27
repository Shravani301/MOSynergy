export const validateForm = ({
  title,
  description,
  locationData,
  activeTab,
  selectedAttendees,
  startDate,
  endDate,
  isAllDayEvent,
  startTime,
  endTime,
  selectedCompany,
  clientDetailsData,
}) => {
  const errors = {};

  const isValidLength = (value, maxLength) =>
    value && value.length <= maxLength;

  const companyNameRegex = /^[A-Za-z0-9\s&.,'\-À-ÖØ-öø-ÿ]+$/;
  const clientNameRegex = /^[A-Za-z\s&.'\-À-ÖØ-öø-ÿ]+$/;
  const clientDesignationRegex = /^[A-Za-z0-9\s&.,'\-À-ÖØ-öø-ÿ]+$/;

  if (!title.trim()) {
    errors.title = "Title is required.";
  } else if (!isValidLength(title, 255)) {
    errors.title = "Title must be 255 characters or fewer.";
  }

  // if (description.trim() && !isValidLength(description, 32767)) {
  //   errors.description = "Description must be 32,767 characters or fewer.";
  // }

  if (locationData.trim() && !isValidLength(locationData, 255)) {
    errors.locationData = "Location must be 255 characters or fewer.";
  }

  if (activeTab !== "personal" && !selectedAttendees?.length) {
    errors.attendees = "At least one attendee is required.";
  }

  if (!startDate) errors.startDate = "Start date is required.";
  if (!endDate) errors.endDate = "End date is required.";
  if (new Date(endDate) < new Date(startDate)) {
    errors.dateRange = "End date cannot be earlier than start date.";
  }

  if (!isAllDayEvent && !startTime) {
    errors.startTime = "Start time is required.";
  }
  if (!isAllDayEvent && !endTime) {
    errors.endTime = "End time is required.";
  }

  if (activeTab === "external") {
    if (!selectedCompany) {
      errors.selectedCompany = "Company is required.";
    } else {
      const companyName =
        typeof selectedCompany === "string"
          ? selectedCompany
          : selectedCompany.name;

      if (!isValidLength(companyName, 127)) {
        errors.selectedCompany =
          "Company Name must be 127 characters or fewer.";
      } else if (!companyNameRegex.test(companyName)) {
        errors.selectedCompany = "Company Name contains invalid characters.";
      }
    }

    clientDetailsData.forEach((client, index) => {
      if (!client.clientName.trim()) {
        errors[`clientName_${index}`] = "Client name is required";
      } else if (!isValidLength(client.clientName, 127)) {
        errors[`clientName_${index}`] =
          "Client Name must be 127 characters or fewer.";
      } else if (!clientNameRegex.test(client.clientName)) {
        errors[`clientName_${index}`] =
          "Client Name contains invalid characters.";
      }

      if (!client.clientDesignation) {
        errors[`clientDesignation_${index}`] = "Client designation is required";
      } else {
        const designationName =
          typeof client.clientDesignation === "object"
            ? client.clientDesignation.name
            : client.clientDesignation;

        if (!isValidLength(designationName, 127)) {
          errors[`clientDesignation_${index}`] =
            "Client Designation must be 127 characters or fewer.";
        } else if (!clientDesignationRegex.test(designationName)) {
          errors[`clientDesignation_${index}`] =
            "Client Designation contains invalid characters.";
        }
      }
    });
  }

  return errors;
};

export const removeValidationError = (prevErrors, field) => {
  const updatedErrors = { ...prevErrors };
  delete updatedErrors[field];
  return updatedErrors;
};

export const compareFormStates = (current, original) => {
  if (!original) return false;

  const filterOrganizer = (attendees) =>
    attendees?.filter((a) => !a.isOrganiser) || [];

  const isEqual =
    current.eventType === original.eventType &&
    current.title === original.title &&
    current.isDescriptionChanged === original.isDescriptionChanged &&
    current.startDate === original.startDate &&
    current.endDate === original.endDate &&
    current.startTime === original.startTime &&
    current.endTime === original.endTime &&
    current.locationData === original.locationData &&
    current.isAllDayEvent === original.isAllDayEvent &&
    current.isMeetingOnline === original.isMeetingOnline &&
    current.selectedCategory === original.selectedCategory &&
    current.repeatFrequescy === original.repeatFrequescy &&
    current.alertFrequency === original.alertFrequency &&
    current.showAsData === original.showAsData &&
    current.priorityData === original.priorityData &&
    JSON.stringify(filterOrganizer(current.attendees)) ===
      JSON.stringify(filterOrganizer(original.attendees)) &&
    JSON.stringify(current.clientDetailsData) ===
      JSON.stringify(original.clientDetailsData) &&
    JSON.stringify(current.uploadedAttachments) ===
      JSON.stringify(original.uploadedAttachments);

  return !isEqual;
};

export const getOrdinalSuffix = (number) => {
  const remainder10 = number % 10;
  const remainder100 = number % 100;

  if (remainder10 === 1 && remainder100 !== 11) {
    return "st";
  } else if (remainder10 === 2 && remainder100 !== 12) {
    return "nd";
  } else if (remainder10 === 3 && remainder100 !== 13) {
    return "rd";
  } else {
    return "th";
  }
};

export const isPastTime = (time, selectedDate) => {
  const today = new Date();
  const selectedDateTime = new Date(selectedDate);

  if (selectedDateTime.toDateString() !== today.toDateString()) {
    return false;
  }

  let [hours, minutes] = time.split(/[: ]/).map(Number);
  let isPM = time.toUpperCase().includes("PM");

  if (isPM && hours !== 12) {
    hours += 12;
  } else if (!isPM && hours === 12) {
    hours = 0;
  }

  const selectedTime = new Date();
  selectedTime.setHours(hours, minutes, 0, 0);

  return selectedTime < today;
};

export const getLocalDate = () => {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().split("T")[0];
};

export const isToday = (dateStr) => {
  const today = new Date().toISOString().split("T")[0];
  return dateStr === today;
};

export const transformAttendeeData = (
  person,
  isCc = false,
  isOptional = false
) => {
  return {
    id: person.id || person.azureId,
    name: person.name || "Unknown",
    designation: person.designation || "Not Specified",
    emailId: person.email || person.emailId || "No Email",
    position: person.position || "Not Specified",
    positionTags: person.positionTags || "Not Specified",
    imageLink: person.image || "",
    isOptional: isOptional,
    isCc: isCc,
    status: person.status || "Pending",
  };
};
