export const filterDashboard = (events, filters, companiesList) => {
  const {
    selectedCompanies,
    selectedEmployees,
    selectedDesignations,
    selectedDepartments,
    searchText,
  } = filters;

  return events.filter((event) => {
    let matchesCompany = true;
    let matchesEmployee = true;
    let matchesDesignation = true;
    let matchesDepartment = true;
    let matchesSearchText = true;

    if (selectedCompanies.length) {
      matchesCompany = event?.clientDetails?.some((client) =>
        selectedCompanies.some((company) => company.id === client.companyId)
      );
    }

    if (selectedDesignations.length) {
      matchesDesignation = event?.clientDetails?.some((client) =>
        selectedDesignations.some(
          (designation) =>
            designation.name?.toLowerCase() ===
            client.clientDesignation?.toLowerCase()
        )
      );
    }

    if (selectedDepartments.length) {
      matchesDepartment =
        event?.eventDetails &&
        selectedDepartments.some(
          (department) =>
            department.name.trim().toLowerCase() ===
            event.eventDetails.organiserDepartment?.trim().toLowerCase()
        );
    }

    if (selectedEmployees.length) {
      matchesEmployee =
        event?.eventDetails &&
        selectedEmployees.some(
          (employee) =>
            employee.email === event.eventDetails.organiserEmail ||
            employee.name === event.eventDetails.organiserName
        );
    }

    if (searchText.trim()) {
      let convertedText = searchText.toLowerCase();

      matchesSearchText =
        event?.eventDetails?.title?.toLowerCase().includes(convertedText) ||
        event?.clientDetails?.some((client) => {
          const matchedCompany = companiesList.find(
            (company) => company.id === client.companyId
          );

          return (
            client.clientDesignation?.toLowerCase().includes(convertedText) ||
            client.clientName?.toLowerCase().includes(convertedText) ||
            (matchedCompany &&
              matchedCompany.name.toLowerCase().includes(convertedText))
          );
        }) ||
        (event?.eventDetails &&
          (event.eventDetails.organiserName
            ?.toLowerCase()
            .includes(convertedText) ||
            event.eventDetails.organiserEmail
              ?.toLowerCase()
              .includes(convertedText) ||
            event.eventDetails.organiserDepartment
              ?.toLowerCase()
              .includes(convertedText) ||
            event.eventDetails.organiserDesignation
              ?.toLowerCase()
              .includes(convertedText)));
    }

    return (
      matchesCompany &&
      matchesEmployee &&
      matchesDesignation &&
      matchesDepartment &&
      matchesSearchText
    );
  });
};
