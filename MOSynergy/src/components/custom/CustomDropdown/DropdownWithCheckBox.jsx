import React, { useState, useRef, useEffect } from "react";
import CustomCheckbox from "../Checkbox";
import { ICONS } from "../../../constants/icons";

const DropdownWithCheckBox = ({
  employees = [],
  dropdownName,
  selectFieldName,
  buttonWidth = "w-full",
  buttonHeight,
  dropDownOpenWidth = "w-[18rem]",
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFields, setSelectedFields] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const toggleEmployee = (employee) => {
    setSelectedFields((prevSelectedFields) => {
      const isSelected = prevSelectedFields.some(
        (selected) => selected.id === employee.id
      );
      if (isSelected) {
        return prevSelectedFields.filter(
          (selected) => selected.id !== employee.id
        );
      } else {
        return [...prevSelectedFields, employee];
      }
    });
  };

  const isEmployeeSelected = (employee) =>
    selectedFields.some((selected) => selected.id === employee.id);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className={`bg-white border border-gray-300 rounded-md py-2 px-4 
        text-left flex justify-between items-center text-black gap-2
        ${buttonWidth} ${buttonHeight}`}
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isLoading}
      >
        <span>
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
          className={`absolute z-10 mt-2 ${dropDownOpenWidth} bg-white border 
          border-gray-300 rounded-md shadow-lg 
        max-h-60 overflow-y-auto`}
        >
          {isLoading ? (
            <div className="p-3 text-center text-gray-500">
              <p>Loading...</p>
            </div>
          ) : (
            <>
              {selectFieldName && (
                <div className="px-3">
                  <div className="flex items-center justify-between py-2 text-black text-base">
                    <p>Select {selectFieldName}</p>
                    <ICONS.CLOSE
                      className="w-4 h-4"
                      onClick={() => setIsOpen(false)}
                    />
                  </div>
                  <hr />
                </div>
              )}
              {employees.map((employee) => (
                <div className="px-3" key={employee.id}>
                  <div className="flex items-center justify-between gap-2 py-2 hover:bg-gray-100 cursor-pointer">
                    <p className="text-black text-sm">{employee.name}</p>
                    <CustomCheckbox
                      checked={isEmployeeSelected(employee)}
                      onChange={() => toggleEmployee(employee)}
                    />
                  </div>
                  <hr />
                </div>
              ))}
              {employees.length === 0 && (
                <p className="text-gray-500 py-2 px-4">No employees found</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default DropdownWithCheckBox;
