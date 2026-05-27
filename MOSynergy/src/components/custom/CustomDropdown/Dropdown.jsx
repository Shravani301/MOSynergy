import React, { useState, useRef, useCallback, useEffect } from "react";
import { ICONS } from "../../../constants/icons";
import TagsClrPicker from "../TagsClrPicker/TagsClrPicker";

const validInputRegex = /^[A-Za-z0-9\s&.,'\-À-ÖØ-öø-ÿ]+$/;

const Dropdown = ({
  label,
  isRequired,
  options = [],
  placeholder,
  allowOptionAddition = false,
  handleClick = () => {},
  borderThickness = "border-b",
  borderColor = "border-primary-mogrey",
  borderStyle = "border-solid",
  borderRadius = "rounded-sm",
  backgroundColor,
  height = "h-12",
  width = "w-full",
  icon: Icon,
  iconHeight = "h-6",
  iconWidth = "w-6",
  isCompanyDropdown = false,
  isDesignationDropdown = false,
  disabled = false,
  selectedTextColor = "text-black",
  priorityClr = false,
  prefilledValue = null,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedValue, setSelectedValue] = useState(prefilledValue);
  const [localOptions, setLocalOptions] = useState(options);
  const [isAddable, setIsAddable] = useState(false);
  const [inputError, setInputError] = useState("");
  const dropdownRef = useRef(null);

  const filteredOptions = localOptions.filter((option) =>
    option?.name?.toLowerCase().includes(searchQuery?.toLowerCase())
  );

  useEffect(() => {
    const isOptionPresent = localOptions.some(
      (opt) => opt?.name?.toLowerCase() === searchQuery?.toLowerCase()
    );

    if (searchQuery.trim()) {
      if (!validInputRegex.test(searchQuery)) {
        setInputError("Invalid characters entered.");
        setIsAddable(false);
      } else if (searchQuery.length > 127) {
        setInputError("Character limit exceeded (max 127).");
        setIsAddable(false);
      } else {
        setInputError("");
        setIsAddable(!isOptionPresent);
      }
    } else {
      setInputError("");
      setIsAddable(false);
    }

    setIsAddable(searchQuery.trim() && !isOptionPresent);
  }, [searchQuery, localOptions]);

  const handleAddCustomCompany = useCallback(() => {
    if (inputError || !isAddable) {
      return;
    }

    if (isAddable && isCompanyDropdown) {
      const customCompany = {
        id: 0,
        name: searchQuery.trim(),
        isCustom: true,
      };

      setSelectedValue(customCompany);
      handleClick(customCompany);
      setSearchQuery("");
      setIsOpen(false);
    }
  }, [inputError, isAddable, isCompanyDropdown, searchQuery, handleClick]);

  const handleAddCustomDesignation = useCallback(() => {
    if (inputError || !isAddable) {
      return;
    }

    if (isAddable && isDesignationDropdown) {
      const customDesignation = {
        id: 0,
        name: searchQuery.trim(),
        isCustom: true,
      };

      setSelectedValue(customDesignation);
      handleClick(customDesignation);
      setSearchQuery("");
      setIsOpen(false);
    }
  }, [inputError, isAddable, isDesignationDropdown, searchQuery, handleClick]);

  const handleSelect = useCallback(
    (option) => {
      if (!disabled) {
        setSelectedValue(option);
        setSearchQuery("");
        setIsOpen(false);
        handleClick(option);
      }
    },
    [handleClick, disabled]
  );

  const handleOutsideClick = useCallback((e) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [handleOutsideClick]);

  useEffect(() => {
    const uniqueOptions = [
      ...new Map(options.map((item) => [item.id, item])).values(),
    ];
    setLocalOptions(uniqueOptions);
  }, [options]);

  useEffect(() => {
    if (prefilledValue) {
      const matchingOption =
        typeof prefilledValue === "object"
          ? options.find((option) => option?.name === prefilledValue?.name)
          : options.find(
              (option) =>
                option.id === prefilledValue || option?.name === prefilledValue
            );

      setSelectedValue(matchingOption || prefilledValue);
    } else {
      setSelectedValue(prefilledValue);
    }
  }, [prefilledValue, options]);

  return (
    <div className={`relative mx-auto ${width}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-primary-moSdarkGrey">
          {label}
          {isRequired && <span className="text-red-500">*</span>}
        </label>
      )}
      <div
        className={`p-3 flex justify-between items-center cursor-pointer 
        ${borderThickness} ${borderColor} ${borderStyle} ${borderRadius} ${backgroundColor} ${height} ${
          disabled ? "cursor-not-allowed bg-gray-200 text-gray-500" : ""
        }`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
      >
        <div className="flex items-center w-[95%]">
          {Icon && (
            <Icon
              className={`${iconWidth} ${iconHeight} me-2 ${
                disabled
                  ? "text-black"
                  : selectedValue
                    ? selectedTextColor
                    : "text-primary-moSdarkGrey"
              }`}
            />
          )}
          {priorityClr && selectedValue && (
            <TagsClrPicker
              outerColor={selectedValue.secondaryColor}
              innerColor={selectedValue.color}
            />
          )}
          <p
            className={`truncate 
              ${selectedValue ? selectedTextColor : "text-gray-500"}
              ${priorityClr && selectedValue ? "ms-2" : ""}
              `}
          >
            {selectedValue?.name || placeholder || "Select"}
          </p>
        </div>
        {!disabled &&
          (isOpen ? (
            <ICONS.DROPUP
              className={`w-4 h-4 ${
                selectedValue ? selectedTextColor : "text-primary-moSdarkGrey"
              }`}
            />
          ) : (
            <ICONS.DROPDOWN
              className={`w-4 h-4 ${
                selectedValue ? selectedTextColor : "text-primary-moSdarkGrey"
              }`}
            />
          ))}
      </div>

      {isOpen && !disabled && (
        <div
          className={`absolute z-10 ${width} bg-white rounded-md border ${borderColor} mt-1 shadow-lg`}
        >
          {allowOptionAddition && (
            <>
              <div className="p-2 flex items-center gap-2 relative">
                <ICONS.SEARCH className="absolute w-5 h-5 ms-2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full pl-10 pr-12 py-2 text-sm border 
                  border-gray-300 rounded-md focus:outline-none"
                  value={searchQuery}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (isCompanyDropdown) {
                        handleAddCustomCompany();
                      } else if (isDesignationDropdown) {
                        handleAddCustomDesignation();
                      }
                    }
                  }}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={disabled}
                />
                <button
                  className="absolute p-[1%] bg-primary-moWhite right-4 
                  top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-black"
                  onClick={() => setSearchQuery("")}
                  disabled={disabled}
                >
                  Clear
                </button>
              </div>
              {inputError && (
                <p className="text-sm font-lato text-primary-moSred p-2">
                  {inputError}
                </p>
              )}
            </>
          )}
          <ul className="max-h-40 overflow-y-auto">
            {filteredOptions.map((option, index) => (
              <li
                key={index}
                className="px-4 py-2 font-lato hover:bg-gray-100 
                cursor-pointer flex items-center"
                onClick={() => handleSelect(option)}
              >
                {priorityClr && (
                  <TagsClrPicker
                    outerColor={option?.secondaryColor}
                    innerColor={option?.color}
                  />
                )}
                <span className={`truncate ${priorityClr ? "ms-2" : ""}`}>
                  {option?.name}
                </span>
              </li>
            ))}
            {isAddable && (
              <li
                className="px-4 py-2 font-lato hover:bg-gray-100 cursor-pointer"
                onClick={
                  isCompanyDropdown
                    ? handleAddCustomCompany
                    : handleAddCustomDesignation
                }
              >
                {searchQuery}
              </li>
            )}
            {!isAddable && filteredOptions.length === 0 && (
              <li className="px-4 py-2 text-gray-500">No results found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Dropdown;
