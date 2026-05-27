import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";
import CalendarButton from "../ExploreCalendar/CalendarButton";
import DropDownWithSearchAndCheck from "../../custom/CustomDropdown/DropDownWithSearchAndCheck";
import { ICONS } from "../../../constants/icons";
import { useDispatch, useSelector } from "react-redux";
import { fetchCommonData } from "../../../redux/slices/CommonDataSlice";
import {
  fetchEventsForExplore,
  markDirty,
} from "../../../redux/slices/EventsSlice";
import {
  formatDateToISOstring,
  getDateAfter31Days,
} from "../../../utils/DateAndTime";
import {
  setFilteredEvents,
  setSelectedCompanies,
  setSelectedEmployees,
  setSelectedDesignations,
  setSearchText,
  clearFilters,
  setSelectedDepartments,
} from "../../../redux/slices/ExploreFilterSlice";
import { filterEvents } from "../../../utils/Filter";
import { useLocation } from "react-router-dom";
import _ from "lodash";

const ExploreHeader = ({ refreshKey }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const searchRef = useRef(null);
  const containerRef = useRef(null);
  const isMobileRef = useRef(false);

  const [isMobile, setIsMobile] = useState(window.outerWidth <= 1024);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [resetAll, setResetAll] = useState(false);
  const [focus, setFocus] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { companies, loading } = useSelector((state) => state.commonData);
  const isDirty = useSelector((state) => state.events.isDirty);
  const events = useSelector((state) => state.events.exploreEvents.data || []);
  const selectedCompanies = useSelector(
    (state) => state.filters.selectedCompanies
  );
  const selectedEmployees = useSelector(
    (state) => state.filters.selectedEmployees
  );
  const selectedDesignations = useSelector(
    (state) => state.filters.selectedDesignations
  );
  const selectedDepartments = useSelector(
    (state) => state.filters.selectedDepartments
  );
  const searchText = useSelector((state) => state.filters.searchText);
  const filteredEvents = useSelector((state) => state.filters.filteredEvents);

  const companiesData = useMemo(() => [...companies], [companies]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(getDateAfter31Days(today));

  const companiesList = useMemo(() => {
    const companies = filteredEvents.flatMap((event) => {
      let eventCompanies = [];
      if (event.companyId) {
        eventCompanies.push({
          id: event.companyId,
          name: event.firstClientName || "N/A",
        });
      }

      if (event.clientDetails && Array.isArray(event.clientDetails)) {
        eventCompanies.push(
          ...event.clientDetails.map((client) => ({
            id: client.companyId,
            name: client.clientName,
          }))
        );
      }

      return eventCompanies;
    });

    const uniqueCompanies = Array.from(
      new Map(companies.map((company) => [company.id, company])).values()
    );

    return uniqueCompanies
      .map((company) => {
        const matchedCompany = companiesData.find(
          (companyData) => companyData.id === company.id
        );
        return matchedCompany || company;
      })
      .filter(Boolean);
  }, [filteredEvents, companiesData]);

  const designationsList = useMemo(() => {
    const uniqueDesignations = new Set();

    const designations = filteredEvents.flatMap((event) =>
      event?.clientDesignations
        ? event.clientDesignations
            .map((designation, index) => ({
              id: `clientDesignations-${event.id}-${index}`,
              name: designation,
              lowerName: designation.toLowerCase(),
            }))
            .filter(({ lowerName }) => {
              if (uniqueDesignations.has(lowerName)) {
                return false;
              }
              uniqueDesignations.add(lowerName);
              return true;
            })
        : []
    );
    return designations.map(({ id, name }) => ({ id, name }));
  }, [filteredEvents]);

  const departmentEmployeesList = useMemo(() => {
    const uniqueEmployees = new Set();

    const employees = filteredEvents.flatMap((event, index) =>
      event?.organiser
        ? {
            id: event.id,
            name: event.organiser.name.trim(),
            lowerName: event.organiser.email.trim().toLowerCase(),
            designation: event.organiser.designation,
            email: event.organiser.email,
            department: event.organiser.department,
          }
        : []
    );

    return employees
      .filter(({ lowerName }) => {
        if (uniqueEmployees.has(lowerName)) {
          return false;
        }
        uniqueEmployees.add(lowerName);
        return true;
      })
      .map(({ id, name, designation, email, department }) => ({
        id,
        name,
        designation,
        email,
        department,
      }));
  }, [filteredEvents]);

  const departmentList = useMemo(() => {
    const uniqueDepartments = new Set();

    const departments = filteredEvents.flatMap((event) =>
      event?.organiser?.department
        ? {
            id: event.id,
            name: event.organiser.department.trim(),
            lowerName: event.organiser.department.trim().toLowerCase(),
          }
        : []
    );

    return departments
      .filter(({ lowerName }) => {
        if (uniqueDepartments.has(lowerName)) {
          return false;
        }
        uniqueDepartments.add(lowerName);
        return true;
      })
      .map(({ id, name }) => ({
        id,
        name,
      }));
  }, [filteredEvents]);

  const handleResetAllDropdowns = useCallback(() => {
    setResetAll(true);
    dispatch(clearFilters());
    setTimeout(() => {
      setResetAll(false);
    }, 100);
  }, [dispatch]);

  const isAnyFilterApplied =
    !selectedCompanies?.length &&
    !selectedEmployees?.length &&
    !selectedDesignations?.length &&
    !selectedDepartments?.length &&
    !searchText;

  const handleSearchChange = (e) => {
    dispatch(setSearchText(e.target.value));
  };

  const handleAddToSearchHistory = useCallback(() => {
    if (!searchText.trim()) return;

    let searchHistory =
      JSON.parse(localStorage.getItem("searchHistoryExplore")) || [];

    searchHistory = [
      searchText,
      ...searchHistory.filter((item) => item !== searchText),
    ];
    searchHistory = searchHistory.slice(0, 20);
    localStorage.setItem("searchHistoryExplore", JSON.stringify(searchHistory));

    setSearchHistory(searchHistory);
  }, [searchText]);

  const filteredSearchHistory = useMemo(() => {
    return searchHistory
      .filter((item) => item.toLowerCase().includes(searchText.toLowerCase()))
      .slice(0, 5);
  }, [searchText, searchHistory]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleAddToSearchHistory();
    }
  };

  const handleResize = useCallback(() => {
    if (!containerRef.current) return;

    const widthCheck = window.innerWidth < 1177;
    const heightCheck =
      containerRef.current.getBoundingClientRect().height > 140;
    const newValue = widthCheck || heightCheck;
    if (isMobileRef.current !== newValue) {
      isMobileRef.current = newValue;
      setIsMobile(newValue);
    }
  }, []);

  useLayoutEffect(()=>{
    handleResize()
  },[handleResize])

  const debouncedResize = useRef(_.debounce(handleResize, 200)).current;

  useEffect(() => {
    const storedHistory =
      JSON.parse(localStorage.getItem("searchHistoryExplore")) || [];
    setSearchHistory(storedHistory);
  }, []);

  useEffect(() => {
    handleResetAllDropdowns();
  }, [
    handleResetAllDropdowns,
    location.pathname,
    fromDate,
    toDate,
    refreshKey,
  ]);

  useEffect(() => {
    const isPageReload = sessionStorage.getItem("wasReloaded");
    if (isPageReload || refreshKey) {
      dispatch(markDirty());
      sessionStorage.removeItem("wasReloaded");
    }
    const handleBeforeUnload = (event) => {
      sessionStorage.setItem("wasReloaded", "true");
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [refreshKey, dispatch]);

  useEffect(() => {
    if (!fromDate || !toDate) return;

    const formattedFromDate = fromDate
      ? formatDateToISOstring(fromDate)
      : undefined;

    const adjustedToDate = toDate ? new Date(toDate) : undefined;
    if (adjustedToDate) {
      adjustedToDate.setHours(23, 59, 59, 999);
    }

    const formattedToDate = adjustedToDate
      ? formatDateToISOstring(adjustedToDate)
      : undefined;

    dispatch(
      fetchEventsForExplore({
        StartDate: formattedFromDate,
        EndDate: formattedToDate,
        isDirty,
      })
    );
  }, [dispatch, fromDate, toDate, isDirty]);

  useEffect(() => {
    const filters = {
      selectedCompanies,
      selectedEmployees,
      selectedDesignations,
      selectedDepartments,
      searchText,
    };

    const newFilteredEvents = isAnyFilterApplied
      ? events
      : filterEvents(events, filters, companiesList);

    if (JSON.stringify(newFilteredEvents) !== JSON.stringify(filteredEvents)) {
      dispatch(setFilteredEvents(newFilteredEvents));
    }
  }, [
    events,
    selectedCompanies,
    selectedEmployees,
    selectedDesignations,
    selectedDepartments,
    searchText,
    isAnyFilterApplied,
    companiesList,
    filteredEvents,
    dispatch,
  ]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setFocus(false);
        handleAddToSearchHistory();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchText, handleAddToSearchHistory]);

  useEffect(() => {
    dispatch(fetchCommonData());

    debouncedResize();
    window.addEventListener("resize", debouncedResize);

    const mutationObserver = new MutationObserver(() => debouncedResize());
    if (containerRef.current) {
      mutationObserver.observe(containerRef.current, {
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    }

    return () => {
      window.removeEventListener("resize", debouncedResize);
      mutationObserver.disconnect();
      debouncedResize.cancel();
    };
  }, [dispatch, debouncedResize]);

  return (
    <>
      <div
        ref={containerRef}
        className="bg-primary-moFilterHeader px-4 pt-16
        flex flex-col md:flex-row md:items-center"
      >
        <div className="flex flex-wrap justify-between items-center w-full">
          <div className="my-4">
            <CalendarButton
              fromDate={fromDate}
              toDate={toDate}
              setFromDate={setFromDate}
              setToDate={setToDate}
            />
          </div>
          {isMobile && (
            <div className="flex items-center gap-2">
              <button
                className={`text-white text-xl border border-primary-moSouterBtnBlue 
                  p-1 md:p-2 rounded-md
                  ${isMenuOpen ? "border-primary-moYellow" : ""}`}
                onClick={() => {
                  setIsMenuOpen((prev) => !prev);
                  setIsSearchOpen(false);
                }}
              >
                {isMenuOpen ? (
                  <ICONS.FILTER className="h-4 w-4 text-primary-moYellow" />
                ) : (
                  <ICONS.FILTER className="h-4 w-4" />
                )}
              </button>
              <button
                className={`text-white text-xl border border-primary-moSouterBtnBlue 
                  p-1 md:p-2 rounded-md
                  ${isSearchOpen ? "border-primary-moYellow" : ""}`}
                onClick={() => {
                  setIsSearchOpen((prev) => !prev);
                  setIsMenuOpen(false);
                }}
              >
                {isSearchOpen ? (
                  <ICONS.LENS className="h-4 w-4 text-primary-moYellow" />
                ) : (
                  <ICONS.LENS className="h-4 w-4" />
                )}{" "}
              </button>
            </div>
          )}
          {isMobile && (
            <hr
              className="w-full border-t 
          border-primary-moSlightGrey opacity-20 p-0 m-0"
            />
          )}
          <div
            className={`${
              !isMenuOpen && !isSearchOpen && isMobile ? "hidden" : "flex"
            } gap-2 my-3 w-full overflow-x-auto pt-1 pb-[0.625rem]  md:pb-0
          md:ml-auto md:w-auto md:flex-nowrap`}
          >
            {(!isMobile || (isMobile && isMenuOpen)) && (
              <>
                <DropDownWithSearchAndCheck
                  fields={companiesList}
                  dropdownName="Company Name"
                  topDropDown="Company"
                  selectFieldName="Company"
                  dropdownWidth="w-[12.5rem]"
                  dropdownOpenWidth="w-[21rem]"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : ""}`}
                  isLoading={loading}
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedCompanies(selected))
                  }
                  prefilledFields={selectedCompanies}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={designationsList}
                  dropdownName="Clients Designation"
                  topDropDown="Client Designation"
                  selectFieldName="Designation"
                  dropdownWidth="w-[12.5rem]"
                  dropdownOpenWidth="w-[21rem]"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : ""}`}
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDesignations(selected))
                  }
                  prefilledFields={selectedDesignations}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={departmentList}
                  dropdownName="Department"
                  topDropDown="Department"
                  selectFieldName="Departments"
                  dropdownWidth="w-[12.5rem]"
                  dropdownOpenWidth="w-[21rem]"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : ""}`}
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDepartments(selected))
                  }
                  prefilledFields={selectedDepartments}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={departmentEmployeesList}
                  dropdownName="Employee Name"
                  topDropDown="Employee Name"
                  selectFieldName="Employee"
                  dropdownWidth="w-[12.5rem]"
                  dropdownOpenWidth="w-[21rem]"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : ""}`}
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedEmployees(selected))
                  }
                  prefilledFields={selectedEmployees}
                  resetAll={resetAll}
                />
              </>
            )}
            {(!isMobile || (isMobile && isSearchOpen)) && (
              <div className="relative w-full md:w-auto" ref={searchRef}>
                <label
                  htmlFor="searchInput"
                  className={`absolute -top-2 left-3 px-1 bg-primary-moFilterHeader
                 text-xs font-medium transition-all 
                 ${focus ? "text-primary-moYellow" : "text-primary-moFilterBorder"}`}
                >
                  Search
                </label>
                <input
                  type="text"
                  id="searchInput"
                  name="searchInput"
                  placeholder="Search Events etc."
                  className={`p-2 rounded-md w-full lg:w-auto
                 bg-primary-moFilterHeader placeholder-white border
                 border-primary-moFilterBorder text-white
                 focus:border-primary-moYellow outline-none
                 ${isMobile ? "md:min-w-[22vw]" : ""}`}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowSuggestions(false), 200)
                  }
                  onClick={() => setFocus(true)}
                  onChange={handleSearchChange}
                  value={resetAll ? "" : searchText}
                  onKeyDown={handleKeyDown}
                />
                {!showSuggestions && searchText !== " " ? (
                  <ICONS.SEARCH
                    className="absolute right-3 top-1/2 transform 
                   -translate-y-1/2 text-white"
                  />
                ) : (
                  <ICONS.CLOSE
                    className="absolute right-3 top-1/2 transform 
                   -translate-y-1/2 text-white cursor-pointer"
                    onClick={() => {
                      dispatch(setSearchText(""));
                      setShowSuggestions(false);
                    }}
                  />
                )}
                {showSuggestions && filteredSearchHistory.length > 0 && (
                  <ul
                    className="absolute bg-white text-black w-full mt-1 
                   rounded-lg shadow-md z-50"
                  >
                    {filteredSearchHistory.map((item, index) => (
                      <li
                        key={index}
                        className="p-2 cursor-pointer border-b"
                        onClick={() => {
                          dispatch(setSearchText(item));
                          setShowSuggestions(false);
                        }}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {!isAnyFilterApplied && (
        <button
          className="flex items-center float-right gap-1
          text-black px-3 py-1 rounded-bl-xl
          shadow-md shadow-[#0000001A] hover:shadow-lg transition-shadow"
          onClick={handleResetAllDropdowns}
        >
          <ICONS.RESET className="w-5 h-5" />
          <span className="text-sm font-semibold">Reset All</span>
        </button>
      )}
    </>
  );
};

export default ExploreHeader;
