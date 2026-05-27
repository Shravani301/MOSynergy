export const filterEvents = (events, filters, companiesList) => {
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
      matchesCompany = selectedCompanies.some(
        (company) => company.id === event.companyId
      );
    }

    if (selectedDesignations.length) {
      matchesDesignation = event?.clientDesignations?.some((client) =>
        selectedDesignations?.some(
          (designation) =>
            designation.name?.toLowerCase() === client.toLowerCase()
        )
      );
    }

    if (selectedDepartments.length) {
      matchesDepartment =
        event?.organiser &&
        selectedDepartments.some(
          (department) =>
            department.name.trim().toLowerCase() ===
            event.organiser.department.trim().toLowerCase()
        );
    }

    if (selectedEmployees.length) {
      matchesEmployee =
        event?.organiser &&
        selectedEmployees.some(
          (employee) => employee.email === event.organiser.email
        );
    }

    if (searchText.trim()) {
      let convertedText = searchText.toLowerCase();

      matchesSearchText =
        event?.title?.toLowerCase().includes(convertedText) ||
        event?.clientDesignations?.some((designation) =>
          designation.toLowerCase().includes(convertedText)
        ) ||
        event?.clientNames?.some((clientName) =>
          clientName.toLowerCase().includes(convertedText)
        ) ||
        companiesList
          .find((company) => company.id === event.companyId)
          ?.name?.toLowerCase()
          .includes(convertedText) ||
        (event?.organiser &&
          (event.organiser.name?.toLowerCase().includes(convertedText) ||
            event.organiser.email?.toLowerCase().includes(convertedText) ||
            event.organiser.department?.toLowerCase().includes(convertedText) ||
            event.organiser.designation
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
