import React, { useState, useRef, useEffect, useCallback } from "react";
import CustomCheckbox from "../Checkbox";
import { ICONS } from "../../../constants/icons";
import UserTags from "../UserTags/UserTags";

const DropDownWithSearchAndCheck = ({
  fields = [],
  dropdownName = "Dropdown",
  topDropDown = "Dropdown",
  selectFieldName = "",
  buttonWidth = "w-full",
  isUserTag = false,
  dropdownOpenWidth = "w-[25rem]",
  buttonHeight,
  isLoading = false,
  prefilledFields = [],
  onSelectionChange,
  resetAll,
  py = "py-2",
  px = "px-4",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFields, setSelectedFields] = useState([]);
  const [localSelectedFields, setLocalSelectedFields] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFields, setFilteredFields] = useState(fields);
  const dropdownRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.outerWidth <= 768);
  const [hasChanges, setHasChanges] = useState(false);

  const [dropdownPosition, setDropdownPosition] = useState({
    left: 0,
    right: "auto",
  });
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  const toggleSelection = (field) => {
    setLocalSelectedFields((prev) => {
      const isSelected = prev.some((selected) => selected.id === field.id);
      const updatedSelection = isSelected
        ? prev.filter((selected) => selected.id !== field.id)
        : [...prev, field];
      setHasChanges(
        JSON.stringify(updatedSelection) !== JSON.stringify(selectedFields)
      );
      return updatedSelection;
    });
  };

  const handleResetAll = useCallback(() => {
    setLocalSelectedFields([]);
    setSelectedFields([]);
    if (onSelectionChange) {
      onSelectionChange([]);
    }
  }, [onSelectionChange]);

  const handleDiscard = () => {
    setLocalSelectedFields(selectedFields);
    if (onSelectionChange) {
      onSelectionChange(selectedFields);
    }
  };

  const handleApply = () => {
    setSelectedFields(localSelectedFields);
    if (onSelectionChange) {
      onSelectionChange(localSelectedFields);
    }
    setIsOpen(false);
  };

  const isEmployeeSelected = (employee) =>
    localSelectedFields.some((selected) => selected.id === employee.id);

  const updateDropdownPosition = useCallback(() => {
    if (dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const windowWidth = window.innerWidth;

      let left = rect.left;
      let right = "auto";

      if (left + 400 > windowWidth) {
        left = Math.max(windowWidth - 400 - 8, 8);
      }

      if (left < 16) {
        left = 8;
      }

      setDropdownPosition({ left, right });
      setIsDropdownVisible(true);
    }
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (resetAll) {
      handleResetAll();
    }
  }, [resetAll, handleResetAll]);

  useEffect(() => {
    setFilteredFields(fields);
  }, [fields]);

  useEffect(() => {
    if (prefilledFields.length > 0 && prefilledFields !== selectedFields) {
      setSelectedFields(prefilledFields);
    }
  }, [prefilledFields, selectedFields]);

  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    setFilteredFields(
      query
        ? fields.filter(
            (field) =>
              field?.name.toLowerCase().includes(query) ||
              field?.email?.toLowerCase().includes(query)
          )
        : fields
    );
  }, [searchQuery, fields]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.outerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedFields);
    }
  }, [selectedFields, onSelectionChange]);

  useEffect(() => {
    setHasChanges(
      JSON.stringify(localSelectedFields) !== JSON.stringify(selectedFields)
    );
  }, [localSelectedFields, selectedFields]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    const handleScroll = () => {
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      window.addEventListener("scroll", handleScroll);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleScroll);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setIsDropdownVisible(false);
      requestAnimationFrame(() => updateDropdownPosition());
    }
  }, [isOpen, updateDropdownPosition]);

  useEffect(() => {
    window.addEventListener("resize", updateDropdownPosition);
    return () => window.removeEventListener("resize", updateDropdownPosition);
  }, [updateDropdownPosition]);

  return (
    <div className="relative" ref={dropdownRef}>
      <label
        htmlFor={`${dropdownName}-button`}
        className={`absolute -top-2 left-3 bg-primary-moFilterHeader px-1
       ${isOpen ? "text-primary-moYellow" : "text-primary-moFilterBorder"} 
      text-xs font-medium`}
      >
        {topDropDown}
      </label>
      <button
        id={`${dropdownName}-button`}
        className={`border border-primary-moFilterBorder rounded-md ${py} ${px}
        text-left flex justify-between items-center text-white
        gap-3 ${buttonWidth} ${buttonHeight} 
        focus:border-primary-moYellow outline-none`}
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isLoading}
      >
        <span className="whitespace-nowrap overflow-hidden text-ellipsis">
          {dropdownName}{" "}
          {selectedFields.length > 0 && <span>({selectedFields.length})</span>}
        </span>

        {isOpen ? (
          <ICONS.DROPUP className="w-3.5 h-6" />
        ) : (
          <ICONS.DROPDOWN className="w-3.5 h-6" />
        )}
      </button>

      {isOpen && (
        <div
          className={`fixed z-20  ${dropdownOpenWidth} bg-white border
           border-gray-300 rounded-md shadow-lg mt-2
            max-h-80 overflow-y-auto
            scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100
           
          `}
          style={{
            left: dropdownPosition.left,
            right: dropdownPosition.right,
            width: isMobile ? "w-[90vw]" : "25rem",
            visibility: isDropdownVisible ? "visible" : "hidden",
          }}
        >
          {isLoading ? (
            <div className="p-3 text-center text-primary-moSlightGrey">
              <p>Loading...</p>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div
                className="top-0 bg-white z-10 px-3 py-2 border-b w-full 
              flex items-center justify-between relative"
              >
                <div className="relative flex items-center w-[92%]">
                  <ICONS.SEARCH
                    className="absolute left-3 top-1/2 transform 
                  -translate-y-1/2 w-5 h-5 text-primary-moSgrey"
                  />
                  <input
                    type="text"
                    placeholder={`Search ${selectFieldName || "..."}`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-14 py-2 border border-gray-300 
                    rounded-md 
                    text-sm text-black bg-primary-moSlightGrey"
                  />
                  <>
                    <div
                      className="absolute right-12 top-1/2 transform 
                    -translate-y-1/2 h-8 w-[1px] bg-gray-300 mr-2"
                    ></div>
                    <button
                      className={`absolute right-3 top-1/2 transform 
                        -translate-y-1/2 text-sm 
                      ${
                        searchQuery ? "text-black" : "text-primary-moSdarkGrey"
                      } 
                    hover:text-black`}
                      onClick={() => setSearchQuery("")}
                    >
                      Clear
                    </button>
                  </>
                </div>

                <ICONS.CLOSE
                  className="w-5 h-5 text-black cursor-pointer absolute right-3"
                  onClick={() => {
                    setIsOpen(false);
                    setSearchQuery("");
                  }}
                />
              </div>

              <div className="px-3 py-2">
                {searchQuery.trim() && (
                  <p className="text-gray-700 font-medium">
                    {filteredFields.length} {topDropDown} Result
                    {filteredFields.length !== 1 ? "s" : ""} Found!
                  </p>
                )}
                {!searchQuery.trim() && selectFieldName && (
                  <p className="text-gray-700 font-medium">
                    Select {selectFieldName}
                  </p>
                )}
              </div>

              {filteredFields.map((data) => (
                <div
                  className="px-3"
                  key={data.id}
                  onClick={() => toggleSelection(data)}
                >
                  <div
                    className="flex items-center justify-between gap-2 
                  py-2 cursor-pointer"
                  >
                    {isUserTag ? (
                      <UserTags
                        icon={data?.image}
                        name={data?.name}
                        position={data?.email}
                      />
                    ) : (
                      <p
                        className="text-black break-words 
                      overflow-hidden whitespace-normal"
                      >
                        {data?.name}
                      </p>
                    )}
                    <CustomCheckbox
                      bgColor="bg-black"
                      onChange={() => toggleSelection(data)}
                      checked={isEmployeeSelected(data)}
                    />
                  </div>
                  <hr />
                </div>
              ))}

              <div className="sticky bottom-0 bg-white z-10 px-3 py-2 w-full">
                <div className="flex gap-2 w-full text-sm font-semibold">
                  <button
                    className="bg-primary-moSlightGrey px-4 py-2 rounded 
                    text-black flex-1 whitespace-nowrap"
                    onClick={() => handleResetAll()}
                  >
                    Reset All
                  </button>
                  <button
                    className={`border border-primary-mogrey px-4 py-2 rounded 
                      text-black flex-1 whitespace-nowrap
                      ${!hasChanges ? "cursor-not-allowed opacity-50" : ""}`}
                    onClick={() => handleDiscard()}
                    disabled={!hasChanges}
                  >
                    Discard
                  </button>
                  <button
                    className={`bg-black px-4 py-2 rounded text-white 
                      flex-1 whitespace-nowrap
                      ${!hasChanges ? "cursor-not-allowed opacity-50" : ""}`}
                    onClick={() => handleApply()}
                    disabled={!hasChanges}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DropDownWithSearchAndCheck;
