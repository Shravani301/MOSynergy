/* eslint-disable no-unused-vars */
import { React, useEffect, useState, useMemo, useRef, useId } from "react";
import Loader from "../custom/Loader/Loader";
import EventTabs from "./EventTabs";
import JoditTextEditor from "./JoditTextEditor";
import DateTimePicker from "./DateTimePicker";
import {
  fetchCommonData,
  markDirtyForCommonData,
} from "../../redux/slices/CommonDataSlice";
import {
  addCompany,
  markDirtyForCompanyData,
} from "../../redux/slices/CompanySlice";
import { AiOutlinePlus } from "react-icons/ai";
import {
  createEvent,
  createEventforInternal,
  markDirty,
} from "../../redux/slices/EventsSlice";
import {
  validateForm,
  removeValidationError,
  compareFormStates,
  isPastTime,
  isToday,
  getLocalDate,
  transformAttendeeData,
} from "./eventUtils";
import { useCallback } from "react";
import { fetchEventById } from "../../redux/slices/EventsSlice";
import { fetchCompanies } from "../../redux/slices/CompanySlice";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import CustomButton from "../custom/CustomButton";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Dropdown from "../custom/CustomDropdown/Dropdown";
import { ICONS } from "../../constants/icons";
import { SlLocationPin } from "react-icons/sl";
import { BsTrash3 } from "react-icons/bs";
import PeopleSearchDropdown from "../custom/CustomDropdown/PeopleSearchDropdown";
import { BsMicrosoftTeams } from "react-icons/bs";
import CategoryClrPicker from "../custom/CategoryClrPicker/CategoryClrPicker";
import { Category } from "../../constants/sample";
import CustomInputField from "../custom/CustomInput/CustomInputField";
import { GoArrowLeft } from "react-icons/go";
import UploadFile from "../custom/UploadFile/UploadFile";
import {
  REPEAT_OPTIONS,
  ALERT_OPTIONS,
  SHOW_AS_OPTIONS,
  PRIORITY_OPTIONS,
} from "../../constants/eventOptions";
import CalendarGrid from "./CalendarGrid";
import { searchEmployees } from "../../redux/slices/SearchEmployeeSlice";
import TimeGrid from "./TimeGrid";
import CustomRecurrenceModal from "./CustomRecurrenceModal";
import {
  getEndOfMonth,
  setCurrentMonth,
  setSelectedDate,
} from "../../redux/slices/CalendarSlice";
import { setEventCreationTime } from "../../redux/slices/EventCreationSlice";

export default function EventCreationForm() {
  const id = useId();

  const [activeTab, setActiveTab] = useState("external");
  const [showCcField, setShowCcField] = useState(false);
  const [isLoadingEmployee, setIsLoadingEmployee] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMeetingOnline, setIsMeetingOnline] = useState(false);
  const [selectedDates] = useState([]);
  const [repeatFrequescy, setRepeatFrequescy] = useState("");
  const [alertFrequency, setAlertFrequency] = useState(0);
  const [showAsData, setShowAsData] = useState("");
  const [isDescriptionChanged, setIsDescriptionChanged] = useState(false);
  const [frequentToSearches, setFrequentToSearches] = useState([]);
  const [frequentCcSearches, setFrequentCcSearches] = useState([]);
  const [title, setTitle] = useState("");
  const [selectedAttendees, setSelectedAttendees] = useState([]);
  const [selectedCcRecipients, setSelectedCcRecipients] = useState([]);
  const [priorityData, setPriorityData] = useState(0);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [originalFormState, setOriginalFormState] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [description, setDescription] = useState("");
  const [isAllDayEvent, setIsAllDayEvent] = useState(false);
  const [people, setPeople] = useState([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [locationData, setLocationData] = useState("");
  const [eventType, setEventType] = useState(0);
  const [uploadedAttachments, setUploadedAttachments] = useState([]);
  const [companyId, setCompanyId] = useState(null);
  const [isMobile, setIsMobile] = useState(window.outerWidth <= 1024);
  const [clientDetailsData, setClientDetailsData] = useState([
    {
      id: `initial-${Date.now()}`,
      companyId: 0,
      companyName: "",
      clientName: "",
      clientDesignation: "",
    },
  ]);
  const [additionalClients, setAdditionalClients] = useState([]);
  const [isCustomPopupOpen, setIsCustomPopupOpen] = useState(false);
  const [repeat, setRepeat] = useState(REPEAT_OPTIONS);
  const [alert, setAlert] = useState(ALERT_OPTIONS);
  const [showAs, setShowAs] = useState(SHOW_AS_OPTIONS);
  const [priority, setPriority] = useState(PRIORITY_OPTIONS);
  const [hasFetched, setHasFetched] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedField, setSelectedField] = useState(null);
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const [timeDropdownPosition, setTimeDropdownPosition] = useState(null);
  const [selectedTimeField, setSelectedTimeField] = useState(null);
  const { designations } = useSelector((state) => state.commonData);
  const [startTime, setStartTime] = useState(
    (() => {
      const now = new Date();
      let minutes = now.getMinutes();

      if (minutes === 0) {
        now.setMinutes(30, 0, 0);
      } else if (minutes > 0 && minutes <= 30) {
        now.setMinutes(30, 0, 0);
      } else {
        now.setMinutes(0, 0, 0);
        now.setHours(now.getHours() + 1);
      }

      return now
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .replace(/^(\d):/, "0$1:");
    })()
  );

  const [endTime, setEndTime] = useState(
    (() => {
      const now = new Date();
      let minutes = now.getMinutes();

      if (minutes === 0) {
        now.setMinutes(30, 0, 0);
      } else if (minutes > 0 && minutes <= 30) {
        now.setMinutes(30, 0, 0);
      } else {
        now.setMinutes(0, 0, 0);
        now.setHours(now.getHours() + 1);
      }

      const endDateTime = new Date(now);
      endDateTime.setMinutes(endDateTime.getMinutes() + 30);

      return endDateTime
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .replace(/^(\d):/, "0$1:");
    })()
  );

  const titleInputRef = useRef(null);

  const [startDate, setStartDate] = useState(getLocalDate());
  const [endDate, setEndDate] = useState(getLocalDate());

  const [searchParams] = useSearchParams();

  const mode = searchParams.get("mode");
  const eventId = searchParams.get("eventId");

  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const dispatch = useDispatch();
  const companies = useSelector((state) => state.companies.data);
  const navigate = useNavigate();

  const employeeResults = useSelector(
    (state) => state?.employeeSearch?.searchResults?.data
  );

  const designationsList = useMemo(() => [...designations], [designations]);

  const FREQUENT_TO_KEY = "frequent_to_list";
  const FREQUENT_CC_KEY = "frequent_cc_list";

  useEffect(() => {
    if (!isUpdateMode && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isUpdateMode]);

  useEffect(() => {
    if (!hasFetched) {
      const fetchDefaultEmployees = async () => {
        setIsLoadingEmployee(true);
        try {
          await dispatch(searchEmployees({ searchText: "anu" }));
          setHasFetched(true);
        } finally {
          setIsLoadingEmployee(false);
        }
      };
      fetchDefaultEmployees();
    }
  }, [dispatch, hasFetched]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (debouncedQuery.length >= 3) {
      setIsLoadingEmployee(true);
      dispatch(searchEmployees({ searchText: debouncedQuery })).finally(() => {
        setIsLoadingEmployee(false);
      });
    }
  }, [debouncedQuery, dispatch]);

  useEffect(() => {
    if (employeeResults?.data && Array.isArray(employeeResults.data)) {
      const formattedPeople = employeeResults.data.map((employee) => ({
        name: employee?.fullName,
        email: employee?.email,
        designationCode: employee?.designationCode,
        active: employee?.active,
      }));
      setPeople(formattedPeople);
    }
  }, [employeeResults]);

  const handleSearch = (input) => {
    if (input.length < 3) {
      setQuery("");
      setPeople([]);
      return;
    }
    setQuery(input);
  };

  const tabs = [
    { id: "external", label: "External" },
    { id: "internal", label: "Internal" },
    { id: "personal", label: "Personal" },
  ];

  const handleTimeDropdownOpen = useCallback((field, event) => {
    setSelectedTimeField(field);

    const rect = event.target.getBoundingClientRect();
    setTimeDropdownPosition({
      top: rect.bottom + window.scrollY + 5,
      left: rect.left + window.scrollX,
    });

    setTimeout(() => {
      setIsTimeDropdownOpen(true);
    }, 0);
  }, []);

  const handleTimeSelect = useCallback(
    (time) => {
      const today = new Date();
      const selectedDate =
        selectedTimeField === "startTime" ? startDate : endDate;
      const selectedDateTime = new Date(selectedDate);

      const formattedTime = time.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      let [hours, minutes] = formattedTime.split(/[: ]/).map(Number);
      let isPM = formattedTime.includes("PM");

      if (isPM && hours !== 12) {
        hours += 12;
      } else if (!isPM && hours === 12) {
        hours = 0;
      }

      selectedDateTime.setHours(hours);
      selectedDateTime.setMinutes(minutes);

      if (selectedDateTime < today) {
        toast.error("You cannot select a past time.");
        return;
      }

      if (selectedTimeField === "startTime") {
        setStartTime((prev) => formattedTime);
        setValidationErrors((prev) => removeValidationError(prev, "startTime"));

        const newEndDateTime = new Date(selectedDateTime);
        newEndDateTime.setMinutes(newEndDateTime.getMinutes() + 30);
        const nextDay = new Date(startDate);

        if (newEndDateTime.getDate() !== selectedDateTime.getDate()) {
          nextDay.setDate(nextDay.getDate() + 1);
          setEndDate(nextDay.toISOString());
        } else {
          setEndDate(nextDay.toISOString());
        }

        const formattedEndTime = newEndDateTime.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });

        setEndTime((prev) => formattedEndTime);
        setValidationErrors((prev) => removeValidationError(prev, "endTime"));
      } else if (selectedTimeField === "endTime") {
        let [startHours, startMinutes] = startTime.split(/[: ]/).map(Number);
        let isStartPM = startTime.includes("PM");

        if (isStartPM && startHours !== 12) {
          startHours += 12;
        } else if (!isStartPM && startHours === 12) {
          startHours = 0;
        }

        let startDateTime = new Date(startDate);
        startDateTime.setHours(startHours, startMinutes);

        if (selectedDateTime < startDateTime) {
          toast.error("End time cannot be earlier than start time.");
          return;
        }

        setEndTime((prev) => formattedTime);
      }

      setIsTimeDropdownOpen(false);
    },
    [selectedTimeField, startTime, startDate, endDate]
  );

  const minTime =
    selectedTimeField === "endTime" && startTime
      ? new Date(`1970-01-01T${startTime}`)
      : null;

  const handleCalendarOpen = (field, event) => {
    setSelectedField(field);
    const rect = event.target.getBoundingClientRect();
    setCalendarPosition({
      top: rect.bottom + window.scrollY + 5,
      left: rect.left + window.scrollX,
    });
    setIsCalendarOpen(true);
  };

  const handleDateSelect = (date) => {
    const newSelectedDate = date.toISOString().split("T")[0];

    if (selectedField === "startDate") {
      if (isAllDayEvent) {
        setStartDate(newSelectedDate);

        if (new Date(newSelectedDate) >= new Date(endDate)) {
          const nextDay = new Date(newSelectedDate);
          nextDay.setDate(nextDay.getDate() + 1);
          setEndDate(nextDay.toISOString().split("T")[0]);
        }

        setValidationErrors((prev) => removeValidationError(prev, "startDate"));
        setValidationErrors((prev) => removeValidationError(prev, "dateRange"));
      } else {
        if (isToday(newSelectedDate)) {
          if (startTime && isPastTime(startTime, newSelectedDate)) {
            setValidationErrors((prev) => ({
              ...prev,
              startTime: "Selected time is Invalid",
            }));
          }
          if (endTime && isPastTime(endTime, newSelectedDate)) {
            setValidationErrors((prev) => ({
              ...prev,
              endTime: "Selected time is Invalid",
            }));
          }
        } else {
          setValidationErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors.startTime;
            delete newErrors.endTime;
            return newErrors;
          });
        }
        setStartDate(newSelectedDate);
        setEndDate(newSelectedDate);
        setValidationErrors((prev) => removeValidationError(prev, "startDate"));
        setValidationErrors((prev) => removeValidationError(prev, "dateRange"));
      }
    } else if (selectedField === "endDate") {
      if (new Date(newSelectedDate) < new Date(startDate)) {
        toast.error("End date cannot be earlier than start date.");
        return;
      }

      if (isAllDayEvent) {
        setEndDate(newSelectedDate);
      } else {
        if (isToday(newSelectedDate)) {
          if (endTime && isPastTime(endTime, newSelectedDate)) {
            setValidationErrors((prev) => ({
              ...prev,
              endTime: "Selected time is Invalid",
            }));
          }
        } else {
          setValidationErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors.endTime;
            return newErrors;
          });
        }
        setEndDate(newSelectedDate);
      }

      setValidationErrors((prev) => removeValidationError(prev, "endDate"));
      setValidationErrors((prev) => removeValidationError(prev, "dateRange"));
    }

    setIsCalendarOpen(false);
  };

  const isDateInRange = (date) => {
    if (startDate && endDate) {
      const start = new Date(startDate).setHours(0, 0, 0, 0);
      const end = new Date(endDate).setHours(23, 59, 59, 999);
      const checkDate = new Date(date).setHours(0, 0, 0, 0);

      return checkDate >= start && checkDate <= end;
    }
    return false;
  };

  const handleBack = () => {
    window.history.back();
  };

  const handleOptionClick = (option) => {
    if (option.id === "Custom" || option.id === "custom") {
      setIsCustomPopupOpen(true);
    }
    setRepeatFrequescy(option.id);
  };

  const handleAlertFrequency = (option) => {
    setAlertFrequency(Number(option.id));
  };

  const handleShowAs = (option) => {
    setShowAsData(option.id);
  };

  useEffect(() => {
    setPriority((prevPriority) =>
      prevPriority.map((item, index) => ({
        ...item,
        selected: index === 0,
      }))
    );
  }, []);

  const handlePriorityClick = (option) => {
    setPriorityData(priority.findIndex((p) => p.id === option.id));

    setPriority((prevPriority) =>
      prevPriority.map((item) => ({
        ...item,
        selected: item.id === option.id,
      }))
    );

    if (option.id === "None") {
      setPriorityData(0);
    } else if (option.id === "High Priority") {
      setPriorityData(1);
    } else if (option.id === "Moderate Priority") {
      setPriorityData(2);
    } else if (option.id === "Low Priority") {
      setPriorityData(3);
    }
  };

  const handleAddMoreClient = () => {
    const newClient = {
      id: Date.now(),
      companyId: companyId,
      clientName: "",
      clientDesignation: "",
    };

    setClientDetailsData((prevDetails) => [...prevDetails, newClient]);
    setAdditionalClients((prev) => [...prev, newClient]);
  };

  const handleRemoveClient = (id) => {
    if (clientDetailsData.length > 1) {
      setClientDetailsData((prevDetails) =>
        prevDetails.filter((client) => client.id !== id)
      );
      setAdditionalClients((prev) => prev.filter((client) => client.id !== id));
    } else {
      toast.error("At least one client is required");
    }
  };

  const handleClientChange = (id, field, value) => {
    setClientDetailsData((prevDetails) =>
      prevDetails.map((client) => {
        if (client.id === id) {
          return { ...client, [field]: value };
        }
        return client;
      })
    );
  };

  const handleCompanyChange = (value) => {
    const newCompanyId = value?.id;

    setCompanyId(newCompanyId);
    setSelectedCompany(value);
    setClientDetailsData((prevDetails) =>
      prevDetails.map((client) => ({
        ...client,
        companyId: newCompanyId,
      }))
    );
  };

  const handleCompanyAdded = () => {
    dispatch(fetchCompanies());
  };

  const handleDesignationAdded = () => {
    dispatch(fetchCommonData());
  };

  const handleAttendeeSelection = (selectedPeople, isCc = false) => {
    const transformedAttendees = selectedPeople?.map((person) =>
      transformAttendeeData(person, isCc, false)
    );

    if (isCc) {
      setSelectedCcRecipients(transformedAttendees);
    } else {
      setSelectedAttendees(transformedAttendees);
    }
    updateFrequentSearches(selectedPeople, isCc);
    setQuery("anu");
  };
  const updateFrequentSearches = (selectedPeople, isCc) => {
    if (!selectedPeople || selectedPeople.length === 0) return;

    const storageKey = isCc ? FREQUENT_CC_KEY : FREQUENT_TO_KEY;
    const storedSearches = JSON.parse(localStorage.getItem(storageKey)) || [];

    const updatedFrequentSearches = [
      ...new Map(
        [...selectedPeople, ...storedSearches].map((person) => [
          person.email,
          person,
        ])
      ).values(),
    ].slice(0, 5);

    localStorage.setItem(storageKey, JSON.stringify(updatedFrequentSearches));
  };

  useEffect(() => {
    setFrequentToSearches(
      JSON.parse(localStorage.getItem(FREQUENT_TO_KEY)) || []
    );
    setFrequentCcSearches(
      JSON.parse(localStorage.getItem(FREQUENT_CC_KEY)) || []
    );
  }, []);

  const handleCategoryClick = (item) => {
    setSelectedCategory((prevCategory) =>
      prevCategory === item?.label ? "" : item?.label
    );
  };

  const validateAndSetTime = (field) => {
    let userInput = field === "startTime" ? startTime : endTime;

    if (!userInput.trim()) return;

    let formattedTime = formatTime(userInput, field);
    if (formattedTime) {
      let selectedDate = field === "startTime" ? startDate : endDate;
      if (isPastTime(formattedTime, selectedDate)) {
        setValidationErrors((prev) => ({
          ...prev,
          [field]: "Selected time is Invalid",
        }));
        return;
      }

      if (field === "startTime") {
        setStartTime(formattedTime);
        autoPopulateEndTime(formattedTime);
      } else {
        setEndTime(formattedTime);
      }
    }
  };

  const handleTimeInput = (value, field) => {
    setValidationErrors((prev) => {
      const updatedErrors = { ...prev };
      delete updatedErrors[field];
      return updatedErrors;
    });

    if (field === "startTime") {
      setStartTime(value);
    } else {
      setEndTime(value);
    }
  };

  const handleTimeEnter = (e, field) => {
    if (e.key === "Enter") {
      validateAndSetTime(field);
    }
  };

  const autoPopulateEndTime = (startTime) => {
    if (!startTime) return;

    let [hours, minutes] = startTime.split(/[: ]/).map(Number);
    let isPM = startTime.includes("PM");

    let startDateTime = new Date();
    startDateTime.setHours(isPM ? (hours % 12) + 12 : hours, minutes);

    let endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + 30);

    if (endDateTime.getDate() !== startDateTime.getDate()) {
      setEndDate((prevDate) => {
        const newDate = new Date(prevDate);
        newDate.setDate(newDate.getDate() + 1);
        return newDate.toISOString().split("T")[0];
      });
    }

    let formattedEndTime = endDateTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    setEndTime(formattedEndTime);
  };

  const handleAllDayEventChange = (checked) => {
    setIsAllDayEvent(checked);

    if (checked) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      setStartTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
      setEndTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );

      setStartDate(now.toISOString().split("T")[0]);
      setEndDate(tomorrow.toISOString().split("T")[0]);
    } else {
      const now = new Date();
      const newEndTime = new Date(now);
      newEndTime.setMinutes(now.getMinutes() + 30);

      setStartTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
      setEndTime(
        newEndTime.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );

      const today = new Date().toISOString().split("T")[0];
      setStartDate(today);
      setEndDate(today);
    }
  };

  const formatTime = (input, field) => {
    input = input.trim();

    let match = input.match(/^(\d{1,2}):?(\d{2})?\s?(AM|PM|am|pm)?$/);
    if (!match) {
      toast.error("Invalid time format! Use HH:MM AM/PM");
      return null;
    }

    let hours = parseInt(match[1], 10);
    let minutes = match[2] ? parseInt(match[2], 10) : 0;
    let amPm = match[3] ? match[3].toUpperCase() : null;

    if (hours < 1 || hours > 12 || minutes > 59) {
      toast.error("Invalid time input.");
      return null;
    }

    if (!amPm) {
      amPm = isSameDateAsToday(field) ? "PM" : "AM";
    }

    return `${hours}:${minutes.toString().padStart(2, "0")} ${amPm}`;
  };

  const isSameDateAsToday = (field) => {
    let selectedDate = field === "startTime" ? startDate : endDate;
    let today = new Date().toISOString().split("T")[0];
    return selectedDate === today;
  };

  const enforceValidTime = (field) => {
    validateAndSetTime(field);
  };

  useEffect(() => {
    const fetchData = async () => {
      await dispatch(fetchCompanies());
    };
    fetchData();
  }, [dispatch]);

  useEffect(() => {
    if (activeTab === "external") {
      setEventType(1);
    } else if (activeTab === "internal") {
      setEventType(2);
    } else if (activeTab === "personal") {
      setEventType(3);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!showCcField) {
      setSelectedCcRecipients([]);
    }
  }, [showCcField]);

  const fetchEventDetails = useCallback(async () => {
    setLoading(true);
    try {
      const result = await dispatch(fetchEventById(eventId));
      if (fetchEventById.fulfilled.match(result)) {
        const data = result.payload?.data;
        const eventDetails = data?.eventDetails || {};
        setTitle(eventDetails?.title || "");
        setUploadedAttachments(eventDetails?.attachmentLinks);
        setDescription(eventDetails?.description || "");
        setStartDate(eventDetails?.startDate || "");
        setEndDate(eventDetails?.endDate || "");
        setStartTime(
          eventDetails.startDate
            ? new Date(eventDetails.startDate).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : ""
        );
        setEndTime(
          eventDetails.endDate
            ? new Date(eventDetails.endDate).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : ""
        );
        setLocationData(eventDetails?.location || "");
        setIsAllDayEvent(eventDetails?.ifAllDay || false);
        setSelectedCategory(eventDetails?.colourTag || "");
        setRepeatFrequescy(eventDetails?.frequency || "");
        setAlertFrequency(eventDetails?.alertFrequency || 0);
        setShowAsData(eventDetails?.showAs || "");

        const priorityIndexMap = {
          0: "None",
          1: "High Priority",
          2: "Moderate Priority",
          3: "Low Priority",
        };

        const selectedPriorityName =
          priorityIndexMap[eventDetails?.priority] || "None";

        setPriority(
          PRIORITY_OPTIONS.map((option) => ({
            ...option,
            selected: option.name === selectedPriorityName,
          }))
        );

        setPriorityData(eventDetails?.priority ?? 0);
        setIsMeetingOnline(eventDetails?.isOnline);

        const attendees = data?.attendees || [];
        setSelectedAttendees(
          attendees?.filter((a) => !a.isCc && !a.isOrganiser)
        );
        const ccRecipients = attendees?.filter((a) => a.isCc);
        setSelectedCcRecipients(ccRecipients);
        setShowCcField(ccRecipients.length > 0);

        const clientDetails = data?.clientDetails || [];
        if (clientDetails.length > 0) {
          setClientDetailsData([...clientDetails]);
          setAdditionalClients(clientDetails.slice(1));

          const companyID = clientDetails[0]?.companyId;
          if (companyID) {
            setCompanyId(companyID);
            const matchingCompany = companies.find(
              (company) => company.id === companyID
            );
            setSelectedCompany(matchingCompany || null);
          }
        }

        if (clientDetails.length > 1) {
          setAdditionalClients(
            clientDetails.slice(1).map((client, index) => ({
              id: client.id || `temp-${Date.now()}-${index}`,
              companyId: client.companyId,
              clientName: client.clientName,
              clientDesignation: client.clientDesignation,
            }))
          );
          setClientDetailsData(
            clientDetails.map((client, index) => ({
              id: client.id || `temp-${Date.now()}-${index}`,
              companyId: client.companyId,
              clientName: client.clientName || "",
              clientDesignation: client.clientDesignation || "",
            }))
          );

          setAdditionalClients(clientDetails.slice(1));
        }
        const companyID = clientDetails[0]?.companyId;

        if (companyID) {
          const matchingCompany = companies.find((company) => {
            return company.id === companyID;
          });
          setSelectedCompany(matchingCompany);
        }

        switch (eventDetails.eventType) {
          case 1:
            setActiveTab("external");
            break;
          case 2:
            setActiveTab("internal");
            break;
          case 3:
            setActiveTab("personal");
            break;
          default:
            setActiveTab("external");
        }
        const originalState = {
          eventType: eventDetails?.eventType,
          title: eventDetails?.title || "",
          isDescriptionChanged: false,
          description: eventDetails?.description || "",
          startDate: eventDetails?.startDate || "",
          endDate: eventDetails?.endDate || "",
          startTime: eventDetails.startDate
            ? new Date(eventDetails.startDate).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : "",
          endTime: eventDetails.endDate
            ? new Date(eventDetails.endDate).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : "",
          locationData: eventDetails?.location || "",
          isAllDayEvent: eventDetails?.ifAllDay || false,
          isMeetingOnline: eventDetails?.isOnline,
          selectedCategory: eventDetails?.colourTag || "",
          repeatFrequescy: eventDetails?.frequency || "",
          alertFrequency: eventDetails?.alertFrequency || 0,
          showAsData: eventDetails?.showAs || "",
          priorityData: eventDetails?.priority ?? 0,
          attendees: data?.attendees || [],
          clientDetailsData: data?.clientDetails || [],
          uploadedAttachments: eventDetails?.attachmentLinks || [],
        };

        setOriginalFormState(originalState);
        setHasChanges(false);

        setTimeout(() => {
          if (titleInputRef.current) {
            titleInputRef.current.focus();
          }
        }, 100);

        setLoading(false);
      } else {
        toast.error("Failed to fetch event details");
      }
    } catch (error) {
      toast.error("Error loading event details");
    }
  }, [eventId, dispatch, companies]);

  const handleSubmit = async () => {
    const errors = validateForm({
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
    });
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      for (const value of Object.values(errors)) {
        if (value.includes("required")) {
          toast.error("Please fill all the mandatory fields.");
          return;
        } else {
          toast.error(value);
          return;
        }
      }
      return;
    }

    const filteredClientDetails = clientDetailsData.filter(
      (client) => client.clientName.trim() && client.clientDesignation
    );

    if (activeTab === "external" && filteredClientDetails.length === 0) {
      toast.error("At least one client is required for external events.");
      return;
    }

    let formattedStartDate, formattedEndDate;

    const parseDateTime = (dateStr, timeStr) => {
      if (!dateStr || !timeStr) {
        toast.error("Invalid date or time. Please check your inputs.");
        return null;
      }

      let [hours, minutes] = timeStr.split(/[: ]/).map(Number);
      const isPM = timeStr.includes("PM");

      if (isPM) {
        hours = hours === 12 ? 12 : hours + 12;
      } else {
        hours = hours === 12 ? 0 : hours;
      }

      if (isNaN(hours) || isNaN(minutes)) {
        toast.error("Invalid time format. Please check your time inputs.");
        return null;
      }

      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        toast.error("Invalid date format. Please check your date inputs.");
        return null;
      }

      date.setHours(hours, minutes, 0, 0);
      return date;
    };

    if (isAllDayEvent) {
      formattedStartDate = new Date(startDate);
      formattedStartDate.setHours(0, 0, 0, 0);

      formattedEndDate = new Date(endDate);
      formattedEndDate.setHours(0, 0, 0, 0);
    } else {
      formattedStartDate = parseDateTime(startDate, startTime);
      formattedEndDate = parseDateTime(endDate, endTime);

      if (!formattedStartDate || !formattedEndDate) {
        toast.error("Invalid date or time. Please check and try again.");
        return;
      }
    }

    const getLocalISOString = (date) => {
      const offset = date.getTimezoneOffset() * 60000;
      return new Date(date.getTime() - offset).toISOString();
    };

    const finalStartDate = getLocalISOString(formattedStartDate);

    if (new Date(finalStartDate) < new Date() && !isAllDayEvent) {
      toast.error(
        "Please select a valid time. Meetings cannot be scheduled in the past."
      );
      return;
    }

    const finalEndDate = getLocalISOString(formattedEndDate);

    const allAttendees = [...selectedAttendees, ...selectedCcRecipients];

    try {
      setLoading(true);

      const updatedClientDetails = filteredClientDetails.map((client) => ({
        ...client,
        companyId: selectedCompany?.id || 0,
        companyName: selectedCompany?.name || "",
        clientDesignationId:
          typeof client.clientDesignation === "object"
            ? client.clientDesignation.isCustom
              ? 0
              : client.clientDesignation.id
            : client.clientDesignation?.id || 0,
        clientDesignation:
          typeof client.clientDesignation === "object"
            ? client.clientDesignation.name
            : client.clientDesignation,
      }));

      const hasCustomCompany =
        selectedCompany?.isCustom && selectedCompany?.id === 0;
      const hasCustomDesignation = filteredClientDetails.some(
        (client) =>
          typeof client.clientDesignation === "object" &&
          client.clientDesignation.isCustom &&
          client.clientDesignation.id === 0
      );

      if (hasCustomCompany) {
        dispatch(markDirtyForCompanyData());
        await dispatch(fetchCompanies());
      }

      if (hasCustomDesignation) {
        dispatch(markDirtyForCommonData());
        await dispatch(fetchCommonData());
      }

      const eventData = {
        eventType,
        title,
        isOptional: showCcField,
        description,
        attachmentLink: uploadedAttachments || [],
        frequency: null,
        // frequency: repeatFrequescy,
        alertFrequency,
        showAs: showAsData,
        priority: priorityData,
        startDate: finalStartDate,
        endDate: finalEndDate,
        location: locationData,
        ifAllDay: isAllDayEvent,
        isOnline: isMeetingOnline,
        colourTag: selectedCategory,
        attendees: allAttendees,
        clientDetails: updatedClientDetails,
      };

      if (isUpdateMode) {
        eventData.id = eventId;
      }

      let action;

      if (eventType === 1) {
        action = await dispatch(createEvent(eventData));
      } else if (eventType === 2 || eventType === 3) {
        action = await dispatch(createEventforInternal(eventData));
      } else {
        toast.error("Invalid event type.");
        setLoading(false);
        return;
      }

      const { payload } = action;
      const statusCode = payload?.statusCode || action?.meta?.requestStatus;

      if (statusCode === 200 || statusCode === "fulfilled") {
        dispatch(markDirty());
        toast.success(
          `Event ${isUpdateMode ? "updated" : "created"} successfully!`
        );
        const selectedDateObj = new Date(startDate);
        dispatch(setSelectedDate(selectedDateObj.toISOString()));
        dispatch(setCurrentMonth(getEndOfMonth(selectedDateObj)));
        dispatch(setEventCreationTime(formattedStartDate.toISOString()));
        navigate("/calendar");
      } else {
        toast.error(
          `Failed to ${isUpdateMode ? "update" : "create"} event. Please try again.`
        );
      }
    } catch (error) {
      toast.error(`Error ${isUpdateMode ? "updating" : "creating"} event`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isUpdateMode) {
      const currentState = {
        eventType,
        title,
        isDescriptionChanged,
        startDate,
        endDate,
        startTime,
        endTime,
        locationData,
        isAllDayEvent,
        isMeetingOnline,
        selectedCategory,
        repeatFrequescy,
        alertFrequency,
        showAsData,
        priorityData,
        attendees: [...selectedAttendees, ...selectedCcRecipients],
        clientDetailsData,
        uploadedAttachments,
      };

      const hasFormChanges = compareFormStates(
        {
          eventType,
          title,
          isDescriptionChanged,
          startDate,
          endDate,
          startTime,
          endTime,
          locationData,
          isAllDayEvent,
          isMeetingOnline,
          selectedCategory,
          repeatFrequescy,
          alertFrequency,
          showAsData,
          priorityData,
          attendees: [...selectedAttendees, ...selectedCcRecipients],
          clientDetailsData,
          uploadedAttachments,
        },
        originalFormState
      );
      setHasChanges(hasFormChanges);
    }
  }, [
    eventType,
    title,
    isDescriptionChanged,
    startDate,
    endDate,
    startTime,
    endTime,
    locationData,
    isAllDayEvent,
    isMeetingOnline,
    selectedCategory,
    repeatFrequescy,
    alertFrequency,
    showAsData,
    priorityData,
    selectedAttendees,
    selectedCcRecipients,
    clientDetailsData,
    uploadedAttachments,
    isUpdateMode,
    originalFormState,
  ]);

  useEffect(() => {
    if (mode === "update" && eventId) {
      setIsUpdateMode(true);
      fetchEventDetails();
    }
  }, [mode, eventId, fetchEventDetails]);

  useEffect(() => {}, [clientDetailsData]);

  useEffect(() => {
    dispatch(fetchCommonData());
    const handleResize = () => setIsMobile(window.outerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [dispatch]);

  useEffect(() => {
    if (companies?.length > 0 && clientDetailsData?.length > 0) {
      const companyID = clientDetailsData[0]?.companyId;
      if (companyID) {
        const matchingCompany = companies.find(
          (company) => company.id === companyID
        );
        setSelectedCompany(matchingCompany);
      }
    }
  }, [companies, clientDetailsData]);

  useEffect(() => {
    const fetchData = async () => {
      await dispatch(fetchCompanies());
    };

    if (!companies || companies.length === 0) {
      fetchData();
    }
  }, [dispatch, companies]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : !isMobile ? (
        <div className="min-h-screen relative flex items-start justify-center bg-white p-4">
          <div className="py-4 mb-16 max-w-4xl min-h-[750px] overflow-y-auto overscroll-y-auto">
            <div className="flex gap-4 justify-start items-center mb-6">
              <span
                onClick={handleBack}
                className="rounded-full cursor-pointer p-2 border border-primary-mogrey bg-white"
              >
                <GoArrowLeft />
              </span>
              <h2 className="text-2xl font-bold font-lato">
                {isUpdateMode ? "Modify Event" : "Create Event"}
              </h2>
            </div>

            <div className="flex gap-8">
              <div className="">
                <EventTabs
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  tabs={tabs}
                />

                <div className="pt-4">
                  <div>
                    <p className="block font-lato text-sm mt-2">
                      Title <span className="text-primary-moSred">*</span>
                    </p>
                    <CustomInputField
                      placeholder="Add Title"
                      ref={titleInputRef}
                      borderStyle="b"
                      valueStyles="font-semibold"
                      value={title}
                      height="40px"
                      onChange={(e) => {
                        setTitle(e);
                        setValidationErrors((prev) =>
                          removeValidationError(prev, "title")
                        );
                      }}
                      borderRadius="0px"
                      backgroundColor="bg-transparent"
                      borderColor="border-primay-mogrey"
                    />
                    {validationErrors.title && (
                      <p className="text-sm font-lato text-primary-moSred">
                        {validationErrors.title}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block font-lato text-sm mt-2">To</label>
                    <PeopleSearchDropdown
                      people={people}
                      prefilledPeople={selectedAttendees}
                      border="border-b border-primary-mogrey"
                      backgroundColor="bg-transparent"
                      placeholder="Search to add people"
                      borderColor="border-primary-mogrey"
                      buttonWidth="w-[23rem]"
                      onSearch={handleSearch}
                      isLoadingEmployee={isLoadingEmployee}
                      allowOptionAddition={true}
                      onClear={() => handleAttendeeSelection([], false)}
                      onChange={(selectedPeople) => {
                        handleAttendeeSelection(selectedPeople, false);
                        setValidationErrors((prev) =>
                          removeValidationError(prev, "attendees")
                        );
                      }}
                    />
                    {validationErrors.attendees && (
                      <p className="text-sm font-lato text-primary-moSred">
                        {validationErrors.attendees}
                      </p>
                    )}
                  </div>
                  <div>
                    <div className="flex justify-between mt-2">
                      <label className="font-lato text-sm">Cc</label>
                      <span className="text-sm flex items-center">
                        <div className="group grid size-4 grid-cols-1">
                          <input
                            id={`${id}-Cc`}
                            name="Cc"
                            checked={showCcField}
                            onChange={(e) => setShowCcField(e.target.checked)}
                            type="checkbox"
                            aria-describedby="Cc-description"
                            className="col-start-1 row-start-1 appearance-none rounded border border-gray-300 bg-white
                     checked:border-black checked:bg-black indeterminate:border-indigo-600 
                     indeterminate:bg-indigo-600 focus-visible:outline focus-visible:outline-2 
                     focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300
                      disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto"
                          />
                          <svg
                            fill="none"
                            viewBox="0 0 14 14"
                            className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center 
                    stroke-white group-has-[:disabled]:stroke-gray-950/25"
                          >
                            <path
                              d="M3 8L6 11L11 3.5"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="opacity-0 group-has-[:checked]:opacity-100"
                            />
                            <path
                              d="M3 7H11"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="opacity-0 group-has-[:indeterminate]:opacity-100"
                            />
                          </svg>
                        </div>
                        <span className="pl-2">Optional</span>
                      </span>
                    </div>
                    {showCcField && (
                      <PeopleSearchDropdown
                        people={people}
                        prefilledPeople={selectedCcRecipients}
                        border="border-b border-primary-mogrey"
                        backgroundColor="bg-transparent"
                        placeholder="Search to add optional people"
                        borderColor="border-primary-mogrey"
                        buttonWidth="w-[23rem]"
                        isLoadingEmployee={isLoadingEmployee}
                        onSearch={handleSearch}
                        onClear={() => handleAttendeeSelection([], true)}
                        isCc={true}
                        allowOptionAddition={true}
                        onChange={(selectedPeople) => {
                          handleAttendeeSelection(selectedPeople, true);
                          setValidationErrors((prev) =>
                            removeValidationError(prev, "attendees")
                          );
                        }}
                      />
                    )}
                  </div>
                  <div>
                    <UploadFile
                      prepopulatedAttachments={uploadedAttachments}
                      onUploadComplete={(newAttachments) => {
                        setUploadedAttachments(newAttachments);
                      }}
                    />
                  </div>
                  <div>
                    <label className="block font-lato text-md font-bold my-2">
                      Description
                    </label>
                    <div className="border-solid border-[1px] bg-primary-moSlightGrey border-primary-moSlightGrey p-2 rounded-md">
                      <JoditTextEditor
                        value={description}
                        originalValue={originalFormState?.description}
                        setIsDescriptionChanged={setIsDescriptionChanged}
                        placeholder="Type your event description here"
                        onChange={(value) => {
                          setDescription(value);
                          setValidationErrors((prev) =>
                            removeValidationError(prev, "description")
                          );
                        }}
                        width={"w-96"}
                      />
                    </div>
                    {validationErrors?.description && (
                      <p className="text-sm font-lato text-primary-moSred">
                        {validationErrors.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block font-lato text-sm mb-1">
                        Repeat
                      </label>
                      <Dropdown
                        icon={ICONS.REPEAT}
                        iconHeight="h-5"
                        prefilledValue={
                          REPEAT_OPTIONS.find(
                            (opt) => opt.id === repeatFrequescy
                          ) || null
                        }
                        iconWidth="w-5"
                        selectedTextColor="font-semibold"
                        options={repeat}
                        onOptionsChange={setRepeat}
                        placeholder="Never"
                        allowOptionAddition={false}
                        handleClick={handleOptionClick}
                      />
                    </div>

                    <div>
                      <p className="block font-lato text-sm mb-1">Alert</p>
                      <Dropdown
                        icon={ICONS.BELL}
                        iconHeight="h-5"
                        selectedTextColor="font-semibold"
                        iconWidth="w-5"
                        prefilledValue={
                          ALERT_OPTIONS.find(
                            (opt) => opt.id === alertFrequency
                          ) || null
                        }
                        handleClick={handleAlertFrequency}
                        options={alert}
                        onOptionsChange={setAlert}
                        placeholder="15 Minutes Before"
                        allowOptionAddition={false}
                      />
                    </div>

                    <div>
                      <label className="block font-lato text-sm mb-1">
                        Show as
                      </label>
                      <Dropdown
                        icon={ICONS.EYE}
                        iconHeight="h-5"
                        selectedTextColor="font-semibold"
                        iconWidth="w-5"
                        options={showAs}
                        prefilledValue={
                          SHOW_AS_OPTIONS.find(
                            (opt) => opt.id === showAsData
                          ) || null
                        }
                        handleClick={handleShowAs}
                        onOptionsChange={setShowAs}
                        placeholder="Busy"
                        allowOptionAddition={false}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-1/2">
                {activeTab === "external" && (
                  <div className="">
                    <div className="mb-2">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">
                          Company Details
                        </h3>
                        <div
                          onClick={handleAddMoreClient}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <AiOutlinePlus className="item-center w-6 h-6" />
                          <p className="flex text-black font-lato text-sm font-bold">
                            Add More Clients
                          </p>
                        </div>
                      </div>
                    </div>
                    <hr className="my-4 border-primary-mogrey" />
                    <div>
                      <label className="block font-lato text-sm mt-2">
                        Company Name
                        <span className="text-primary-moSred">*</span>
                      </label>
                      <Dropdown
                        options={companies}
                        placeholder="Select"
                        onCompanyAdded={handleCompanyAdded}
                        selectedTextColor="font-semibold"
                        prefilledValue={selectedCompany}
                        isCompanyDropdown={true}
                        addCompanyApi={async (companyName) => {
                          const response = await addCompany({
                            name: companyName,
                          });
                          return response.data;
                        }}
                        allowOptionAddition={true}
                        handleClick={(value) => {
                          handleCompanyChange(value);
                          setValidationErrors((prev) =>
                            removeValidationError(prev, "selectedCompany")
                          );
                        }}
                      />
                      {validationErrors.selectedCompany && (
                        <p className="text-sm font-lato text-primary-moSred">
                          {validationErrors.selectedCompany}
                        </p>
                      )}
                    </div>

                    {clientDetailsData.map((client, index) => (
                      <div key={client.id} className="space-y-4">
                        <div>
                          <label className="block text-sm mt-2">
                            {`Client Name`}
                            <span className="text-primary-moSred">*</span>
                          </label>
                          <CustomInputField
                            placeholder="Type name"
                            borderStyle="b"
                            valueStyles="font-semibold"
                            borderRadius="0px"
                            backgroundColor="bg-transparent"
                            borderColor="border-primary-mogrey"
                            height="40px"
                            width="100%"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                            value={client.clientName}
                            onChange={(e) => {
                              handleClientChange(client.id, "clientName", e);
                              setValidationErrors((prev) =>
                                removeValidationError(
                                  prev,
                                  `clientName_${index}`
                                )
                              );
                            }}
                          />
                          {validationErrors[`clientName_${index}`] && (
                            <p className="text-sm font-lato text-primary-moSred">
                              {validationErrors[`clientName_${index}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block font-lato text-sm mt-2">
                            Client Designation
                            <span className="text-primary-moSred">*</span>
                          </label>
                          <Dropdown
                            options={designationsList}
                            placeholder="Select"
                            isDesignationDropdown={true}
                            allowOptionAddition={true}
                            onDesignationAdded={handleDesignationAdded}
                            selectedTextColor="font-semibold"
                            prefilledValue={client.clientDesignation}
                            handleClick={(value) => {
                              handleClientChange(
                                client.id,
                                "clientDesignation",
                                value
                              );
                              setValidationErrors((prev) =>
                                removeValidationError(
                                  prev,
                                  `clientDesignation_${index}`
                                )
                              );
                            }}
                          />
                          {validationErrors[`clientDesignation_${index}`] && (
                            <p className="text-sm font-lato text-primary-moSred">
                              {validationErrors[`clientDesignation_${index}`]}
                            </p>
                          )}
                        </div>

                        {clientDetailsData.length > 1 && (
                          <div className="flex justify-between items-center">
                            <button
                              className="text-primary-moSred text-xs font-semibold flex items-center gap-2"
                              onClick={() => handleRemoveClient(client.id)}
                            >
                              <BsTrash3 className="w-4 h-4" />
                              Remove Client
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  <DateTimePicker
                    startDate={startDate}
                    setStartDate={setStartDate}
                    endDate={endDate}
                    setEndDate={setEndDate}
                    startTime={startTime}
                    setStartTime={setStartTime}
                    endTime={endTime}
                    setEndTime={setEndTime}
                    isAllDayEvent={isAllDayEvent}
                    handleAllDayEventChange={handleAllDayEventChange}
                    handleCalendarOpen={handleCalendarOpen}
                    handleTimeDropdownOpen={handleTimeDropdownOpen}
                    handleTimeInput={handleTimeInput}
                    handleTimeEnter={handleTimeEnter}
                    enforceValidTime={enforceValidTime}
                    validationErrors={validationErrors}
                    removeValidationError={removeValidationError}
                    setValidationErrors={setValidationErrors}
                  />
                  <div>
                    <label className="block text-md text-black font-lato font-bold mb-1">
                      Location
                    </label>
                    <hr className="my-4 border-primary-mogrey" />
                    <div className="relative">
                      <span className="text-sm font-lato">
                        Meeting Location
                      </span>
                      <div className="flex items-center gap-2">
                        <SlLocationPin className="h-5 w-5 text-gray-600" />
                        <CustomInputField
                          placeholder="Add Location"
                          value={locationData}
                          height="40px"
                          width="100%"
                          valueStyles="font-semibold"
                          onChange={(e) => setLocationData(e)}
                          backgroundColor="bg-transparent"
                          borderColor="border-primary-mogrey"
                        />
                      </div>
                    </div>
                    {validationErrors.locationData && (
                      <p className="text-sm font-lato text-primary-moSred">
                        {validationErrors.locationData}
                      </p>
                    )}
                  </div>

                  <div className="border-t pt-4 mt-4 border-b border-primary-mogrey pb-4">
                    <span className="text-sm font-lato block mb-2">
                      Online Meeting
                    </span>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex font-lato items-center gap-2 font-semibold">
                        <BsMicrosoftTeams className="text-primary-moSpurple text-lg" />
                        <span>Microsoft Teams Meeting</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          onClick={(e) =>
                            setIsMeetingOnline(e?.target?.checked)
                          }
                          type="checkbox"
                          className="sr-only peer"
                          checked={isMeetingOnline}
                          readOnly
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block font-lato text-sm mb-1">
                      Select Priority
                    </label>
                    <Dropdown
                      options={priority}
                      onOptionsChange={setPriority}
                      prefilledValue={
                        priority.find((option) => option.selected)?.name || 0
                      }
                      placeholder="None"
                      selectedTextColor="font-semibold"
                      handleClick={handlePriorityClick}
                      allowOptionAddition={false}
                      priorityClr={true}
                    />
                  </div>
                  <div className="mt-4">
                    <label className="block font-lato text-sm mb-1">
                      Categories Tags
                    </label>
                    <div className="flex gap-2">
                      {Category?.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2 pt-2 pb-2"
                        >
                          <CategoryClrPicker
                            color={item?.color}
                            isSelected={selectedCategory === item?.label}
                            onClick={() => handleCategoryClick(item)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="fixed bottom-2 w-full ml-[30rem] bg-white py-4 flex gap-4">
              <CustomButton
                borderColor="border-primary-mogrey"
                bgClr="bg-white"
                fontWeight="font-semibold"
                txtClr="text-black"
                handleClick={handleBack}
                label="Discard"
              />
              <CustomButton
                borderColor="border-black"
                fontWeight="font-semibold"
                bgClr={
                  isUpdateMode && !hasChanges
                    ? "bg-black cursor-not-allowed pointer-events-none"
                    : "bg-black"
                }
                handleClick={() => {
                  if (isUpdateMode && !hasChanges) {
                    toast.error(
                      "You cannot update because no changes were made."
                    );
                  } else {
                    handleSubmit();
                  }
                }}
                disabled={isUpdateMode && !hasChanges}
                txtClr="text-white"
                label={isUpdateMode ? "Update & Send" : "Create & Send"}
              />
            </div>
          </div>
          {isCalendarOpen && (
            <CalendarGrid
              onClose={() => setIsCalendarOpen(false)}
              onSelectDate={handleDateSelect}
              position={calendarPosition}
              selectedDates={selectedDates}
              isDateInRange={isDateInRange}
            />
          )}
          {isTimeDropdownOpen && (
            <TimeGrid
              onClose={() => setIsTimeDropdownOpen(false)}
              onSelectTime={handleTimeSelect}
              position={timeDropdownPosition}
              startDate={startDate}
              endDate={endDate}
              minTime={minTime}
              selectedStartTime={
                selectedTimeField === "endTime" ? startTime : null
              }
            />
          )}
          {isCustomPopupOpen && (
            <CustomRecurrenceModal
              isOpen={isCustomPopupOpen}
              onClose={() => setIsCustomPopupOpen(false)}
            />
          )}
        </div>
      ) : (
        <div className="min-h-screen pb-20 flex flex-col items-start justify-start bg-gray-50">
          <div className="w-full">
            <div className="flex gap-4 justify-start items-center border-b border-primary-mogrey p-4">
              <span onClick={handleBack}>
                <GoArrowLeft className="w-6 h-6 cursor-pointer" />
              </span>
              <h2 className="text-xl font-bold font-lato">
                {isUpdateMode ? "Modify Event" : "Create Event"}
              </h2>
            </div>

            <div className="w-full p-4">
              <EventTabs
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                tabs={tabs}
              />
              <div className="pt-4">
                <div className="w-full">
                  <p className="block font-lato text-sm mt-2">
                    Title <span className="text-primary-moSred">*</span>
                  </p>
                  <CustomInputField
                    placeholder="Add Title"
                    borderStyle="b"
                    ref={titleInputRef}
                    valueStyles="font-semibold"
                    value={title}
                    height="40px"
                    onChange={(e) => {
                      setTitle(e);
                      setValidationErrors((prev) =>
                        removeValidationError(prev, "title")
                      );
                    }}
                    borderRadius="0px"
                    backgroundColor="bg-transparent"
                    borderColor="border-primay-mogrey"
                    width="100%"
                  />
                  {validationErrors.title && (
                    <p className="text-sm font-lato text-primary-moSred">
                      {validationErrors.title}
                    </p>
                  )}
                </div>

                <div className="w-full">
                  <label className="block font-lato text-sm mt-2">To</label>
                  <PeopleSearchDropdown
                    people={people}
                    prefilledPeople={selectedAttendees}
                    border="border-b border-primary-mogrey"
                    backgroundColor="bg-transparent"
                    placeholder="Search to add people"
                    borderColor="border-primary-mogrey"
                    onSearch={handleSearch}
                    isLoadingEmployee={isLoadingEmployee}
                    allowOptionAddition={true}
                    onClear={() => handleAttendeeSelection([], false)}
                    onChange={(selectedPeople) => {
                      handleAttendeeSelection(selectedPeople, false);
                      setValidationErrors((prev) =>
                        removeValidationError(prev, "attendees")
                      );
                    }}
                  />
                  {validationErrors.attendees && (
                    <p className="text-sm text-primary-moSred font-lato">
                      {validationErrors.attendees}
                    </p>
                  )}
                </div>

                <div className="w-full">
                  <div className="flex justify-between mt-2">
                    <label className="font-lato text-sm">Cc</label>
                    <span className="text-sm flex items-center">
                      <div className="group grid size-4 grid-cols-1">
                        <input
                          id={`${id}-Cc`}
                          name="Cc"
                          checked={showCcField}
                          onChange={(e) => setShowCcField(e.target.checked)}
                          type="checkbox"
                          aria-describedby="Cc-description"
                          className="col-start-1 row-start-1 appearance-none rounded border border-gray-300 bg-white
                     checked:border-black checked:bg-black indeterminate:border-indigo-600 
                     indeterminate:bg-indigo-600 focus-visible:outline focus-visible:outline-2 
                     focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300
                      disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto"
                        />
                        <svg
                          fill="none"
                          viewBox="0 0 14 14"
                          className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center 
                    stroke-white group-has-[:disabled]:stroke-gray-950/25"
                        >
                          <path
                            d="M3 8L6 11L11 3.5"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="opacity-0 group-has-[:checked]:opacity-100"
                          />
                          <path
                            d="M3 7H11"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="opacity-0 group-has-[:indeterminate]:opacity-100"
                          />
                        </svg>
                      </div>
                      <span className="pl-2">Optional</span>
                    </span>
                  </div>
                  {showCcField && (
                    <PeopleSearchDropdown
                      people={people}
                      prefilledPeople={selectedCcRecipients}
                      border="border-b border-primary-mogrey"
                      backgroundColor="bg-transparent"
                      placeholder="Search to add people"
                      borderColor="border-primary-mogrey"
                      onSearch={handleSearch}
                      isLoadingEmployee={isLoadingEmployee}
                      allowOptionAddition={true}
                      isCc={true}
                      onClear={() => handleAttendeeSelection([], true)}
                      onChange={(selectedPeople) => {
                        handleAttendeeSelection(selectedPeople, true);
                        setValidationErrors((prev) =>
                          removeValidationError(prev, "attendees")
                        );
                      }}
                    />
                  )}
                </div>

                {activeTab === "external" && (
                  <div className="space-y-4 mt-8">
                    <div className="mb-2">
                      <div className="flex justify-between items-center">
                        <h3 className="text-md font-semibold">
                          Company Details
                        </h3>
                        <div
                          onClick={handleAddMoreClient}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <AiOutlinePlus className="w-6 h-6" />
                          <p className="text-black font-lato text-sm font-bold">
                            Add More Clients
                          </p>
                        </div>
                      </div>
                    </div>
                    <hr className="border-primary-mogrey" />
                    <div>
                      <label className="block font-lato text-sm mt-2">
                        Company Name
                        <span className="text-primary-moSred">*</span>
                      </label>
                      <Dropdown
                        options={companies}
                        placeholder="Select"
                        selectedTextColor="font-semibold"
                        onCompanyAdded={handleCompanyAdded}
                        prefilledValue={selectedCompany}
                        isCompanyDropdown={true}
                        allowOptionAddition={true}
                        handleClick={(value) => {
                          handleCompanyChange(value);
                          setValidationErrors((prev) =>
                            removeValidationError(prev, "selectedCompany")
                          );
                        }}
                      />
                      {validationErrors.selectedCompany && (
                        <p className="text-sm font-lato text-primary-moSred">
                          {validationErrors.selectedCompany}
                        </p>
                      )}
                    </div>
                    {clientDetailsData.map((client, index) => (
                      <div key={client.id} className="space-y-4">
                        <div>
                          <label className="block text-sm mt-2">
                            {`Client Name`}
                            <span className="text-primary-moSred">*</span>
                          </label>
                          <CustomInputField
                            placeholder="Type name"
                            borderStyle="b"
                            valueStyles="font-semibold"
                            borderRadius="0px"
                            backgroundColor="bg-transparent"
                            borderColor="border-primary-mogrey"
                            height="40px"
                            width="100%"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                            value={client.clientName}
                            onChange={(e) => {
                              handleClientChange(client.id, "clientName", e);
                              setValidationErrors((prev) =>
                                removeValidationError(
                                  prev,
                                  `clientName_${index}`
                                )
                              );
                            }}
                          />
                          {validationErrors[`clientName_${index}`] && (
                            <p className="text-sm font-lato text-primary-moSred">
                              {validationErrors[`clientName_${index}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block font-lato text-sm mt-2">
                            Client Designation
                            <span className="text-primary-moSred">*</span>
                          </label>
                          <Dropdown
                            options={designationsList}
                            placeholder="Select"
                            isDesignationDropdown={true}
                            allowOptionAddition={true}
                            onDesignationAdded={handleDesignationAdded}
                            selectedTextColor="font-semibold"
                            prefilledValue={client.clientDesignation}
                            handleClick={(value) => {
                              handleClientChange(
                                client.id,
                                "clientDesignation",
                                value
                              );
                              setValidationErrors((prev) =>
                                removeValidationError(
                                  prev,
                                  `clientDesignation_${index}`
                                )
                              );
                            }}
                          />
                          {validationErrors[`clientDesignation_${index}`] && (
                            <p className="text-sm font-lato text-primary-moSred">
                              {validationErrors[`clientDesignation_${index}`]}
                            </p>
                          )}
                        </div>

                        {clientDetailsData.length > 1 && (
                          <div className="flex justify-between items-center">
                            <button
                              className="text-primary-moSred text-xs font-semibold flex items-center gap-2"
                              onClick={() => handleRemoveClient(client.id)}
                            >
                              <BsTrash3 className="w-4 h-4" />
                              Remove Client
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="w-full">
                  <UploadFile
                    width="w-full"
                    prepopulatedAttachments={uploadedAttachments}
                    onUploadComplete={(newAttachments) => {
                      setUploadedAttachments(newAttachments);
                    }}
                  />
                </div>

                <div className="w-full">
                  <label className="block font-lato text-md font-bold my-2">
                    Description
                  </label>
                  <JoditTextEditor
                    value={description}
                    originalValue={originalFormState?.description}
                    setIsDescriptionChanged={setIsDescriptionChanged}
                    placeholder="Type your event description here"
                    onChange={(value) => {
                      setDescription(value);
                      setValidationErrors((prev) =>
                        removeValidationError(prev, "description")
                      );
                    }}
                    width={"w-full"}
                  />
                  {validationErrors.description && (
                    <p className="text-sm font-lato text-primary-moSred">
                      {validationErrors.description}
                    </p>
                  )}
                </div>

                <div className="space-y-4 mt-4">
                  <DateTimePicker
                    startDate={startDate}
                    setStartDate={setStartDate}
                    endDate={endDate}
                    setEndDate={setEndDate}
                    startTime={startTime}
                    setStartTime={setStartTime}
                    endTime={endTime}
                    setEndTime={setEndTime}
                    isAllDayEvent={isAllDayEvent}
                    handleAllDayEventChange={handleAllDayEventChange}
                    handleCalendarOpen={handleCalendarOpen}
                    handleTimeDropdownOpen={handleTimeDropdownOpen}
                    handleTimeInput={handleTimeInput}
                    handleTimeEnter={handleTimeEnter}
                    enforceValidTime={enforceValidTime}
                    validationErrors={validationErrors}
                    removeValidationError={removeValidationError}
                    setValidationErrors={setValidationErrors}
                  />
                </div>
                <div>
                  <label className="block text-md text-black font-lato font-bold mt-4">
                    Location
                  </label>
                  <hr className="my-4 border-primary-mogrey" />
                  <div className="relative">
                    <span className="text-sm font-lato">Meeting Location</span>
                    <div className="flex items-center gap-2">
                      <SlLocationPin className="h-5 w-5 text-gray-600" />
                      <CustomInputField
                        placeholder="Add Location"
                        value={locationData}
                        height="40px"
                        valueStyles="font-semibold"
                        width="100%"
                        onChange={(e) => setLocationData(e)}
                        backgroundColor="bg-transparent"
                        borderColor="border-primary-mogrey"
                      />
                      {validationErrors.locationData && (
                        <p className="text-sm font-lato text-primary-moSred">
                          {validationErrors.locationData}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 mt-4">
                  <span className="text-sm font-lato block mb-2">
                    Online Meeting
                  </span>
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2 font-lato font-semibold">
                      <BsMicrosoftTeams className="text-primary-moSpurple text-lg" />
                      <span>Microsoft Teams Meeting</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        onClick={(e) => setIsMeetingOnline(e?.target?.checked)}
                        type="checkbox"
                        className="sr-only peer"
                        checked={isMeetingOnline}
                        readOnly
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                </div>
                <hr className="my-4 border-primary-mogrey" />

                <div className="space-y-4 mt-4">
                  <div className="w-full">
                    <label className="block font-lato text-sm mb-1">
                      Repeat
                    </label>
                    <Dropdown
                      icon={ICONS.REPEAT}
                      iconHeight="h-5"
                      prefilledValue={
                        REPEAT_OPTIONS.find(
                          (opt) => opt.id === repeatFrequescy
                        ) || null
                      }
                      iconWidth="w-5"
                      selectedTextColor="font-semibold"
                      options={repeat}
                      onOptionsChange={setRepeat}
                      placeholder="Never"
                      allowOptionAddition={false}
                      handleClick={handleOptionClick}
                      className="w-full max-w-full"
                    />
                  </div>

                  <div className="w-full">
                    <p className="block font-lato text-sm mb-1">Alert</p>
                    <Dropdown
                      icon={ICONS.BELL}
                      iconHeight="h-5"
                      iconWidth="w-5"
                      selectedTextColor="font-semibold"
                      prefilledValue={
                        ALERT_OPTIONS.find(
                          (opt) => opt.id === alertFrequency
                        ) || null
                      }
                      handleClick={handleAlertFrequency}
                      options={alert}
                      onOptionsChange={setAlert}
                      placeholder="15 Minutes Before"
                      allowOptionAddition={false}
                      className="w-full max-w-full"
                    />
                  </div>

                  <div className="w-full">
                    <label className="block font-lato text-sm mb-1">
                      Show as
                    </label>
                    <Dropdown
                      icon={ICONS.EYE}
                      iconHeight="h-5"
                      selectedTextColor="font-semibold"
                      iconWidth="w-5"
                      options={showAs}
                      prefilledValue={
                        SHOW_AS_OPTIONS.find((opt) => opt.id === showAsData) ||
                        null
                      }
                      handleClick={handleShowAs}
                      onOptionsChange={setShowAs}
                      placeholder="Busy"
                      allowOptionAddition={false}
                      className="w-full max-w-full"
                    />
                  </div>

                  <div className="w-full">
                    <label className="block font-lato text-sm mb-1">
                      Select Priority
                    </label>
                    <Dropdown
                      options={priority}
                      onOptionsChange={setPriority}
                      prefilledValue={
                        priority.find((option) => option.selected) || 0
                      }
                      placeholder="None"
                      selectedTextColor="font-semibold"
                      handleClick={handlePriorityClick}
                      allowOptionAddition={false}
                      priorityClr={true}
                    />
                  </div>
                </div>

                <div className="mt-4 mb-4 w-full">
                  <label className="block font-lato text-sm mb-1">
                    Categories Tags
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {Category?.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-2 pt-2 pb-2"
                      >
                        <CategoryClrPicker
                          color={item?.color}
                          isSelected={selectedCategory === item?.label}
                          onClick={() => handleCategoryClick(item)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="fixed bottom-0 w-full bg-gray-50 border-t border-primary-mogrey p-4 
            flex justify-around items-center"
          >
            <CustomButton
              borderColor="border-primary-mogrey"
              bgClr="bg-white"
              txtClr="text-black"
              fontWeight="font-semibold"
              handleClick={handleBack}
              label="Discard"
              className="w-full max-w-[90%]"
            />
            <CustomButton
              borderColor="border-black"
              fontWeight="font-semibold"
              bgClr={
                isUpdateMode && !hasChanges
                  ? "bg-black cursor-not-allowed pointer-events-none"
                  : "bg-black"
              }
              handleClick={() => {
                if (isUpdateMode && !hasChanges) {
                  toast.error(
                    "You cannot update because no changes were made."
                  );
                } else {
                  handleSubmit();
                }
              }}
              disabled={isUpdateMode && !hasChanges}
              txtClr="text-white"
              label={isUpdateMode ? "Update & Send" : "Create & Send"}
            />
          </div>
          {isCalendarOpen && (
            <CalendarGrid
              onClose={() => setIsCalendarOpen(false)}
              onSelectDate={handleDateSelect}
              position={calendarPosition}
              selectedDates={selectedDates}
              isDateInRange={isDateInRange}
            />
          )}
          {isTimeDropdownOpen && (
            <TimeGrid
              onClose={() => setIsTimeDropdownOpen(false)}
              onSelectTime={handleTimeSelect}
              startDate={startDate}
              endDate={endDate}
              position={timeDropdownPosition}
              minTime={minTime}
            />
          )}
          {isCustomPopupOpen && (
            <CustomRecurrenceModal
              isOpen={isCustomPopupOpen}
              onClose={() => setIsCustomPopupOpen(false)}
            />
          )}
        </div>
      )}
    </>
  );
}
