import React, { useState, useRef, useCallback, useEffect } from "react";
import { ICONS } from "../../../constants/icons";
import CustomButton from "../CustomButton";
import ProfileCardPopup from "../../UserInfo/ProfileCardPopup";
import { FaClockRotateLeft } from "react-icons/fa6";

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

const Loader = () => (
  <div className="flex justify-center items-center p-4">
    <div
      className="animate-spin w-5 h-5 border-2 border-gray-300 
    border-t-primary-moSgrey rounded-full"
    />
  </div>
);

const PeopleSearchDropdown = ({
  people = [],
  placeholder = "Search to add people",
  allowOptionAddition = false,
  border = "border border-gray-300",
  borderRadiusBtn = "rounded-none",
  borderRadiusPopup = "rounded-md",
  borderColor = "border-gray-300",
  backgroundColor = "bg-transparent",
  dropDownOpenWidth = "w-full",
  buttonWidth = "w-full",
  onClear = () => {},
  onChange = () => {},
  prefilledPeople = [],
  onSearch = () => {},
  isCc = false,
  isLoadingEmployee = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPersonForPopup, setSelectedPersonForPopup] = useState(null);
  const [isProfilePopupOpen, setIsProfilePopupOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredPeople, setFilteredPeople] = useState([]);
  const [selectedPeople, setSelectedPeople] = useState([]);
  const [frequentSearches, setFrequentSearches] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState(() => () => {});

  const dropdownRef = useRef(null);
  const profilePopupRef = useRef(null);

  const FREQUENT_SEARCH_KEY = isCc ? "frequent_cc_list" : "frequent_to_list";

  useEffect(() => {
    const debounceFn = debounce(onSearch, 500);
    setDebouncedSearch(() => debounceFn);
  }, [onSearch]);

  const handleRemoveAll = () => {
    setSelectedPeople([]);
    onChange([]);
    onClear();
  };

  useEffect(() => {
    if (prefilledPeople && prefilledPeople.length > 0) {
      const mappedPrefilledPeople = prefilledPeople.map((person) => ({
        id: person?.id,
        name: person.name,
        email: person.email || person.emailId,
        image: person.image,
        isFromDropdown: true,
      }));
      setSelectedPeople(mappedPrefilledPeople);
    }
  }, [prefilledPeople]);

  const handlePersonClick = (e, person) => {
    if (!e.target.closest('[data-delete-button="true"]')) {
      if (person.isFromDropdown !== false) {
        handleOpenProfilePopup(person);
      }
    }
  };

  useEffect(() => {
    const storedFrequentSearches =
      JSON.parse(localStorage.getItem(FREQUENT_SEARCH_KEY)) || [];
    setFrequentSearches(storedFrequentSearches);
  }, [FREQUENT_SEARCH_KEY]);

  useEffect(() => {
    if (searchQuery.length === 0){
      onSearch('anu')
    }
    if (searchQuery.length >= 3) {
      debouncedSearch(searchQuery);
    }

    const peopleArray = Array.isArray(people) ? people : [];

    const filtered =
      searchQuery.trim() === ""
        ? peopleArray
        : peopleArray.filter(
            (person) =>
              person?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (person?.email || person?.emailId)
                ?.toLowerCase()
                .includes(searchQuery.toLowerCase())
          );

    setFilteredPeople(filtered);
  }, [searchQuery, people, debouncedSearch, onSearch]);

  const handleAddNewOption = useCallback(() => {
    if (!isValidEmail(searchQuery)) {
      alert("Please enter a valid email address");
      return;
    }

    const email = searchQuery.trim();
    const name = email.split("@")[0];

    const newPerson = {
      id: Date.now(),
      name: name,
      email: email,
      image: "",
      status: "New",
      designation: "Not Specified",
      position: "Not Specified",
      positionTags: "Not Specified",
      isFromDropdown: false,
    };

    if (!selectedPeople.some((p) => p.email === email)) {
      const updatedSelection = [...selectedPeople, newPerson];
      setSelectedPeople(updatedSelection);
      onChange(updatedSelection);
    }

    setSearchQuery("");
    setIsOpen(false);
  }, [searchQuery, selectedPeople, onChange]);

  const handleOutsideClick = useCallback(
    (e) => {
      if (isProfilePopupOpen) {
        return;
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        if (allowOptionAddition && isValidEmail(searchQuery)) {
          handleAddNewOption();
        }
        setIsOpen(false);
      }
      if (
        profilePopupRef.current &&
        !profilePopupRef.current.contains(e.target) &&
        e.target.closest(".profile-card-trigger") === null
      ) {
        setIsProfilePopupOpen(false);
        setSelectedPersonForPopup(null);
      }
    },
    [allowOptionAddition, searchQuery, handleAddNewOption, isProfilePopupOpen]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [handleOutsideClick]);

  const handleOpenProfilePopup = (person) => {
    const enhancedPerson = {
      ...person,
      id: person?.id,
      firstName: person.name?.split(" ")[0] || "",
      requesterEmail: person.email || person.emailId,
      lastName: person.name?.split(" ").slice(1).join(" ") || "",
      email: person.email || person.emailId,
      designation: person.designation || "Not Specified",
      department: person.department || "Not Specified",
      phone: person.phone || "Not Specified",
      company: person.company || "Not Specified",
      location: person.location || "Not Specified",
    };

    setSelectedPersonForPopup(enhancedPerson);
    setIsProfilePopupOpen(true);
  };

  const handleSelectPerson = (person) => {
    if (!selectedPeople.some((p) => p.email === person.email)) {
      const updatedSelection = [...selectedPeople, person];
      setSelectedPeople(updatedSelection);
      onChange(updatedSelection);
    }

    setSearchQuery("");
    setFilteredPeople([]);
    setIsOpen(false);
  };

  const handleTogglePerson = (person) => {
    const isSelected = selectedPeople.some((p) => p.email === person.email);
    const updatedSelection = isSelected
      ? selectedPeople.filter((p) => p.email !== person.email)
      : [...selectedPeople, person];

    setSelectedPeople(updatedSelection);
    onChange(updatedSelection);

    setSearchQuery("");
    setFilteredPeople([]);
    setIsOpen(false);
  };

  const calculatePopupPosition = () => {
    const position = { top: "50px", left: "200px" };

    const viewportWidth = window.outerWidth;
    const viewportHeight = window.outerWidth;

    if (dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();

      if (rect.left + 500 > viewportWidth) {
        position.left = "0px";
      }

      if (rect.top + 400 > viewportHeight) {
        position.top = "-420px";
      }
    }

    return position;
  };

  const renderAvatar = (person) => {
    if (person.image && person.image.startsWith("http")) {
      return (
        <img
          src={person.image}
          alt={person.name}
          className="w-8 h-8 rounded-full object-cover"
        />
      );
    }
    const initials = `${person.name?.charAt(0)}${person.name?.split(" ")[1]?.charAt(0) || ""}`;
    return (
      <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-white font-bold">
        {initials.toUpperCase()}
      </div>
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div
        className={`py-3 flex justify-between items-center ${border} ${borderRadiusBtn} ${buttonWidth}`}
      >
        <input
          type="text"
          placeholder={placeholder}
          className={`outline-none flex-grow ${borderColor} ${backgroundColor}`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              allowOptionAddition &&
              isValidEmail(searchQuery)
            ) {
              handleAddNewOption();
            }
          }}
        />
        <div className="flex items-center gap-2">
          <button
            className="text-primary-moSgrey hover:text-black"
            onClick={() => {
              setSearchQuery("");
              setIsOpen(false);
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          className={`absolute z-10 ${dropDownOpenWidth} bg-white ${border} ${borderRadiusPopup} mt-1 shadow-lg`}
        >
          {isLoadingEmployee ? (
            <Loader />
          ) : searchQuery.trim() === "" && frequentSearches.length > 0 ? (
            <>
              <ul className="max-h-60 overflow-y-auto py-2">
                {frequentSearches.map((person, index) => (
                  <li
                    key={`${person.email}-${index}`}
                    className="flex justify-between items-center py-2 px-2 rounded-md cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSelectPerson(person)}
                  >
                    <div className="flex items-center gap-3">
                      <FaClockRotateLeft className="text-gray-500" />{" "}
                      {renderAvatar(person)}
                      <div className="flex flex-col">
                        <p className="text-sm font-bold">{person.name}</p>
                        <p className="text-xs text-gray-600">{person.email}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="p-3">
              {searchQuery.trim() === "" ? (
                <p className="text-gray-700 font-medium mb-2">Attendees</p>
              ) : (
                <p className="text-gray-700 font-medium mb-2">
                  {filteredPeople.length} Result
                  {filteredPeople.length !== 1 ? "s" : ""} Found
                </p>
              )}
              {filteredPeople.length > 0 ? (
                <ul className="max-h-60 overflow-y-auto py-2">
                  {filteredPeople.map((person, index) => (
                    <li
                      key={`${person?.id || person.email || person.emailId}-${index}`}
                      className="flex justify-between items-center py-2 rounded-md moSlightGrey hover:bg-primary-moSlightGrey"
                    >
                      <div className="flex items-center gap-3">
                        {renderAvatar(person)}
                        <div className="flex flex-col">
                          <p className="text-sm font-bold truncate max-w-[150px]">
                            {person.name}
                          </p>
                          <p className="text-xs text-gray-600 truncate max-w-[150px]">
                            {person.email || person.emailId}
                          </p>
                        </div>
                      </div>
                      <CustomButton
                        handleClick={() => handleTogglePerson(person)}
                        label={
                          selectedPeople.some((p) => p.email === person.email)
                            ? "Remove"
                            : "Add"
                        }
                        btnWidth="max-w-28"
                        btnHeight="h-auto"
                        btnPadding="px-3 py-1"
                        btnBorderRadius="rounded-md"
                        textSize="text-sm"
                        fontWeight="font-medium"
                        bgClr={
                          selectedPeople.some((p) => p.email === person.email)
                            ? "bg-transparent"
                            : "bg-black"
                        }
                        txtClr={
                          selectedPeople.some((p) => p.email === person.email)
                            ? "text-primary-moSred"
                            : "text-white"
                        }
                        borderColor={
                          selectedPeople.some((p) => p.email === person.email)
                            ? "border-primary-moSgrey"
                            : undefined
                        }
                        icon={
                          selectedPeople.some((p) => p.email === person.email)
                            ? ICONS.DELETE
                            : ICONS.PLUS
                        }
                        iconHeight="h-6"
                        iconWidth="w-6"
                        margin="me-2"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm">No results found</p>
              )}
            </div>
          )}
        </div>
      )}
      {selectedPeople.length > 0 && (
        <div
          className={`mt-2 flex flex-wrap gap-2 ${buttonWidth} overflow-hidden`}
        >
          <ul className="flex flex-wrap gap-2">
            {selectedPeople.map((person, index) => (
              <React.Fragment
                key={`${person?.id || person.email || person.emailId}-${index}`}
              >
                <li
                  onClick={(e) => handlePersonClick(e, person)}
                  className="flex items-center cursor-pointer justify-center gap-3 
                  bg-gray-100 p-2 rounded-md max-w-[200px]"
                >
                  <div className="flex flex-col overflow-hidden gap-1">
                    <p className="text-sm font-bold text-black truncate max-w-[200px]">
                      {person.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {person.email || person.emailId}
                    </p>
                  </div>
                  <div data-delete-button="true">
                    <CustomButton
                      handleClick={() => handleTogglePerson(person)}
                      icon={ICONS.DELETE}
                      btnWidth="w-5"
                      btnHeight="h-5"
                      iconWidth="w-5"
                      iconHeight="h-5"
                      btnPadding="p-0"
                      bgClr="bg-none"
                    />
                  </div>
                </li>
                {isProfilePopupOpen &&
                  selectedPersonForPopup &&
                  selectedPersonForPopup.email === person.email && (
                    <div
                      ref={profilePopupRef}
                      className="profile-card-trigger"
                      style={calculatePopupPosition()}
                      onMouseDownCapture={(e) => e.stopPropagation()}
                      onMouseUpCapture={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ProfileCardPopup
                        emailToFormat={selectedPersonForPopup.email}
                        onClose={() => {
                          setIsProfilePopupOpen(false);
                          setSelectedPersonForPopup(null);
                        }}
                        position={calculatePopupPosition()}
                      />
                    </div>
                  )}
              </React.Fragment>
            ))}
          </ul>
        </div>
      )}
      {selectedPeople.length > 0 && (
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-gray-700 font-semibold">
            {selectedPeople.length} selected
          </span>
          <CustomButton
            handleClick={handleRemoveAll}
            icon={ICONS.DELETE}
            label="Remove All"
            btnHeight="h-5 text-lato text-sm"
            iconPosition="right"
            iconWidth="w-5"
            iconHeight="h-5"
            txtClr="text-primary-moSred"
            bgClr="bg-none"
          />
        </div>
      )}
    </div>
  );
};

export default PeopleSearchDropdown;
