import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCommonData } from "../../../redux/slices/CommonDataSlice";
import {
  clearDashboardFilters,
  setDashboardSearchText,
  setFilteredDashboardEvents,
  setSelectedDashboardCompanies,
  setSelectedDashboardDepartments,
  setSelectedDashboardDesignations,
  setSelectedDashboardEmployees,
} from "../../../redux/slices/DashboardFilterSlice";
import DropDownWithSearchAndCheck from "../../custom/CustomDropdown/DropDownWithSearchAndCheck";
import { ICONS } from "../../../constants/icons";
import { filterDashboard } from "../../../utils/FilterDasboard";
import { useLocation } from "react-router-dom";
import _ from "lodash";

const DashboardHeader = ({
  activeTab,
  setActiveTab,
  activeStatus,
  setActiveStatus,
  counts,
  setFiltersCleared,
  localData,
}) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const containerRef = useRef(null);
  const searchRef = useRef(null);
  const isMobileRef = useRef(false);

  const [isMobile, setIsMobile] = useState(window.outerWidth <= 1024);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [resetAll, setResetAll] = useState(false);
  const [focus, setFocus] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { companies, loading } = useSelector((state) => state.commonData);
  const selectedCompanies = useSelector(
    (state) => state.dashboardFilter.selectedDashboardCompanies
  );
  const selectedEmployees = useSelector(
    (state) => state.dashboardFilter.selectedDashboardEmployees
  );
  const selectedDesignations = useSelector(
    (state) => state.dashboardFilter.selectedDashboardDesignations
  );
  const filteredDashboardEvents = useSelector(
    (state) => state.dashboardFilter.filteredDashboardEvents
  );
  const searchText = useSelector(
    (state) => state.dashboardFilter.dashboardSearchText
  );
  const selectedDepartments = useSelector(
    (state) => state.dashboardFilter.selectedDashboardDepartments
  );

  const companiesData = useMemo(() => [...companies], [companies]);

  const companiesList = useMemo(() => {
    const companies = filteredDashboardEvents.flatMap((event) =>
      event?.clientDetails
        ? event.clientDetails.map((client) => ({
            id: client.companyId,
            name: client.clientName,
          }))
        : []
    );
    const uniqueCompanies = Array.from(
      new Map(companies.map((company) => [company.id, company])).values()
    );
    return uniqueCompanies
      .map((company) =>
        companiesData.find((companyData) => companyData.id === company.id)
      )
      .filter(Boolean);
  }, [filteredDashboardEvents, companiesData]);

  const designationsList = useMemo(() => {
    const designations = filteredDashboardEvents.flatMap((event, eventIndex) =>
      event?.clientDetails
        ? event.clientDetails.map((client, clientIndex) => ({
            id: `${client.companyId}-${eventIndex}-${clientIndex}`,
            name: client.clientDesignation,
          }))
        : []
    );

    return Array.from(
      new Map(
        designations.map((designation) => [
          designation.name.toLowerCase(),
          designation,
        ])
      ).values()
    );
  }, [filteredDashboardEvents]);

  const departmentEmployeesList = useMemo(() => {
    const uniqueEmployees = new Set();

    const employees = filteredDashboardEvents.flatMap((event) =>
      event?.eventDetails
        ? {
            id: `organiser-${event.eventDetails.id}`,
            name: event.eventDetails.organiserName.trim(),
            lowerName: event.eventDetails.organiserName.trim().toLowerCase(),
            designation: event.eventDetails.organiserDesignation,
            email: event.eventDetails.organiserEmail,
            isOrganizer: true,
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
      .map(({ id, name, designation, email, isOrganizer }) => ({
        id,
        name,
        designation,
        email,
        isOrganizer,
      }));
  }, [filteredDashboardEvents]);

  const departmentList = useMemo(() => {
    const uniqueDepartments = new Set();

    const departments = filteredDashboardEvents.flatMap((event, index) =>
      event?.eventDetails?.organiserDepartment
        ? {
            id: `organiser-${event.eventDetails.id}-${index}`,
            name: event.eventDetails.organiserDepartment.trim(),
            lowerName: event.eventDetails.organiserDepartment
              .trim()
              .toLowerCase(),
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
  }, [filteredDashboardEvents]);

  const handleResetAllDropdowns = useCallback(() => {
    setResetAll(true);
    setFiltersCleared(true);
    dispatch(clearDashboardFilters());
    setTimeout(() => {
      setResetAll(false);
    }, 100);
  }, [dispatch, setFiltersCleared]);

  const isAnyFilterApplied =
    !selectedCompanies?.length &&
    !selectedEmployees?.length &&
    !selectedDesignations?.length &&
    !selectedDepartments?.length &&
    !searchText;

  const handleSearchChange = (e) => {
    dispatch(setDashboardSearchText(e.target.value));
  };

  const handleAddToSearchHistory = useCallback(() => {
    if (!searchText.trim()) return;

    let searchHistory =
      JSON.parse(localStorage.getItem("searchHistoryDashboard")) || [];

    searchHistory = [
      searchText,
      ...searchHistory.filter((item) => item !== searchText),
    ];
    searchHistory = searchHistory.slice(0, 20);
    localStorage.setItem(
      "searchHistoryDashboard",
      JSON.stringify(searchHistory)
    );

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

    const widthCheck = window.innerWidth < 1337;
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
      JSON.parse(localStorage.getItem("searchHistoryDashboard")) || [];
    setSearchHistory(storedHistory);
  }, []);

  useEffect(() => {
    const filters = {
      selectedCompanies,
      selectedEmployees,
      selectedDesignations,
      selectedDepartments,
      searchText,
    };

    const newFilteredEvents = isAnyFilterApplied
      ? localData
      : filterDashboard(localData, filters, companiesList);

    if (
      JSON.stringify(newFilteredEvents) !==
      JSON.stringify(filteredDashboardEvents)
    ) {
      dispatch(setFilteredDashboardEvents(newFilteredEvents));
    }
  }, [
    localData,
    selectedCompanies,
    selectedEmployees,
    selectedDesignations,
    selectedDepartments,
    searchText,
    isAnyFilterApplied,
    companiesList,
    filteredDashboardEvents,
    dispatch,
  ]);

  useEffect(() => {
    if (localData) {
      handleResetAllDropdowns();
    }
  }, [handleResetAllDropdowns, localData, activeTab]);

  useEffect(() => {
    handleResetAllDropdowns();
  }, [handleResetAllDropdowns, location.pathname]);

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
        className={`pt-16 px-4 bg-primary-moFilterHeader`}
      >
        <div className="flex flex-wrap">
          <div
            className="grid grid-cols-2 bg-white rounded-md  
            border border-gray-300 p-1 my-3 w-full md:w-auto"
          >
            <button
              onClick={() => setActiveTab("received")}
              className={`font-semibold font-lato text-base flex items-center justify-center
              leading-none transition-all duration-300 p-2 rounded-md ${
                activeTab === "received"
                  ? "bg-primary-moSBlack text-white"
                  : "bg-white text-black"
              }`}
            >
              Received
            </button>
            <button
              onClick={() => setActiveTab("sent")}
              className={`font-semibold text-base flex items-center justify-center 
                leading-none transition-all duration-300 p-2 rounded-md ${
                  activeTab === "sent"
                    ? "bg-black text-white"
                    : "bg-white text-black"
                }`}
            >
              Sent
            </button>
          </div>
          <div
            className={`flex text-sm font-medium items-center
              md:mx-3
              ${isMobile ? "justify-between" : ""}`}
          >
            <div className={`flex flex-nowrap whitespace-nowrap}`}>
              {["pending", "declined", "accepted"].map((status) => (
                <span
                  key={status}
                  onClick={() => setActiveStatus(status)}
                  className={`cursor-pointer relative ${
                    activeStatus === status
                      ? `text-primary-moWhite md:bg-primary-moSDarkPurple`
                      : "text-primary-moSlightPurple"
                  }
                  ${isMobile ? "px-1 py-3" : ""}
                   md:py-5 md:px-2`}
                >
                  {status === "pending" && `Pending (${counts.pending})`}
                  {status === "declined" && `Declined (${counts.declined})`}
                  {status === "accepted" && `Accepted (${counts.accepted})`}

                  {activeStatus === status && (
                    <span
                      className="absolute -bottom-1 left-0 w-full 
                              h-1 bg-primary-moYellowCard"
                    ></span>
                  )}
                </span>
              ))}
            </div>
          </div>
          {isMobile && (
            <div className="flex items-center gap-2 ml-auto">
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
                )}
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
            } gap-2 my-3 w-full overflow-x-auto pt-1 pb-[0.625rem] md:pb-0
          md:ml-auto md:w-auto md:flex-nowrap`}
          >
            {(!isMobile || (isMobile && isMenuOpen)) && (
              <>
                <DropDownWithSearchAndCheck
                  fields={companiesList}
                  dropdownName="Company Name"
                  topDropDown="Company"
                  selectFieldName="Company"
                  isLoading={loading}
                  py="py-2"
                  px="px-2"
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDashboardCompanies(selected))
                  }
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : "min-w-[12vw]"}`}
                  dropdownOpenWidth="w-[21rem]"
                  prefilledFields={selectedCompanies}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={designationsList}
                  dropdownName="Client Designation"
                  topDropDown="Client Designation"
                  selectFieldName="Designation"
                  py="py-2"
                  px="px-2"
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDashboardDesignations(selected))
                  }
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : "min-w-[12vw]"}`}
                  dropdownOpenWidth="w-[21rem]"
                  prefilledFields={selectedDesignations}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={departmentList}
                  dropdownName="Department"
                  topDropDown="Department"
                  selectFieldName="Departments"
                  py="py-2"
                  px="px-2"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : "min-w-[12vw]"}`}
                  dropdownOpenWidth="w-[21rem]"
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDashboardDepartments(selected))
                  }
                  prefilledFields={selectedDepartments}
                  resetAll={resetAll}
                />
                <DropDownWithSearchAndCheck
                  fields={departmentEmployeesList}
                  dropdownName="Employee Name"
                  topDropDown="Employee Name"
                  selectFieldName="Employee"
                  py="py-2"
                  px="px-2"
                  buttonWidth={`${isMobile ? "md:min-w-[22vw] w-full" : "min-w-[12vw]"}`}
                  dropdownOpenWidth="w-[21rem]"
                  prefilledFields={selectedEmployees}
                  onSelectionChange={(selected) =>
                    dispatch(setSelectedDashboardEmployees(selected))
                  }
                  resetAll={resetAll}
                />
              </>
            )}
            {(!isMobile || (isMobile && isSearchOpen)) && (
              <div className={`relative w-full md:w-auto`} ref={searchRef}>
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
                      dispatch(setDashboardSearchText(""));
                      setShowSuggestions(false);
                    }}
                  />
                )}
                {showSuggestions && filteredSearchHistory.length > 0 && (
                  <ul
                    className="absolute bg-white w-full mt-1 rounded-lg 
                shadow-md z-50 text-black"
                  >
                    {filteredSearchHistory.map((item, index) => (
                      <li
                        key={index}
                        className="p-2 cursor-pointer border-b"
                        onClick={() => {
                          dispatch(setDashboardSearchText(item));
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
          className={`flex items-center gap-1 absolute right-0 bg-white
          text-black px-3 py-1 rounded-bl-xl shadow-md shadow-[#0000001A] 
          hover:shadow-lg transition-shadow ${isMenuOpen ? "z-10" : "z-40"}`}
          onClick={handleResetAllDropdowns}
        >
          <ICONS.RESET className="w-5 h-5" />
          <span className="text-sm font-semibold">Reset All</span>
        </button>
      )}
    </>
  );
};

export default DashboardHeader;
