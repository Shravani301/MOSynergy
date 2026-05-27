import React, { useState, useEffect } from "react";
import CalendarRange from "./CalendarRange";
import { ICONS } from "../../../constants/icons";

const CalendarButton = ({ fromDate, toDate, setFromDate, setToDate }) => {
  const [showFromDateCalender, setShowFromDateCalender] = useState(false);
  const [showToDateCalender, setShowToDateCalender] = useState(false);
  const [tempFromDate, setTempFromDate] = useState(fromDate);
  const [tempToDate, setTempToDate] = useState(toDate);
  const [isChanged, setIsChanged] = useState(false);

  useEffect(() => {
    setTempFromDate(fromDate);
    setTempToDate(toDate);
  }, [fromDate, toDate]);

  const formatDate = (date) => {
    if (!date) return "Select Date";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleFromDateClick = () => {
    setShowFromDateCalender((prev) => !prev);
    setShowToDateCalender(false);
  };

  const handleToDateClick = () => {
    setShowToDateCalender((prev) => !prev);
    setShowFromDateCalender(false);
  };

  const handleScheduleDate = (date, type) => {
    const adjustedDate = new Date(date);
    adjustedDate.setHours(0, 0, 0, 0);

    if (type === "from") {
      setTempFromDate(adjustedDate);
      if (!tempToDate || adjustedDate > tempToDate) {
        setTempToDate(adjustedDate);
      }
    } else if (type === "to") {
      setTempToDate(adjustedDate);
      if (!tempFromDate || adjustedDate < tempFromDate) {
        setTempFromDate(adjustedDate);
      }
    }

    setIsChanged(true);
  };

  const handleDone = () => {
    setFromDate(tempFromDate);
    setToDate(tempToDate);
    closePopup();
  };

  const handleCancel = () => {
    setTempFromDate(fromDate);
    setTempToDate(toDate);
    closePopup();
  };

  const closePopup = () => {
    setShowFromDateCalender(false);
    setShowToDateCalender(false);
    setIsChanged(false);
  };

  return (
    <div className="flex items-center relative">
      <div className="relative">
        <label
          htmlFor="from-date-button"
          className={`absolute -top-2 left-3 bg-primary-moFilterHeader 
            px-1 text-xs font-medium z-10 
          ${
            showFromDateCalender
              ? "text-primary-moYellow"
              : "text-primary-moFilterBorder"
          }`}
        >
          From Date
        </label>
        <button
          id="from-date-button"
          className="w-[8rem] h-[2.5rem] bg-primary-moFilterHeader 
          text-white flex items-center justify-center gap-2 ml-1 
          rounded-lg border border-primary-moFilterBorder 
          focus:border-primary-moYellow outline-none"
          onClick={handleFromDateClick}
        >
          <p className="w-[5rem] text-sm md:text-base font-normal leading-normal">
            {formatDate(fromDate)}
          </p>
          <ICONS.CALENDAR className="h-4 w-4" />
        </button>
      </div>

      <div className="relative">
        <label
          htmlFor="to-date-button"
          className={`absolute -top-2 left-6 bg-primary-moFilterHeader 
            px-1 text-xs font-medium z-10 
          ${
            showToDateCalender
              ? "text-primary-moYellow"
              : "text-primary-moFilterBorder"
          }`}
        >
          To Date
        </label>
        <button
          id="to-date-button"
          className="w-[8rem] h-[2.5rem] bg-primary-moFilterHeader 
          text-white flex items-center justify-center gap-2 ml-2 md:ml-4
          rounded-lg border border-primary-moFilterBorder 
          focus:border-primary-moYellow outline-none"
          onClick={handleToDateClick}
        >
          <p className="w-[5rem] text-sm md:text-base font-normal leading-normal">
            {formatDate(toDate)}
          </p>
          <ICONS.CALENDAR className="h-4 w-4" />
        </button>
      </div>

      {(showFromDateCalender || showToDateCalender) && (
        <div
          className={`absolute ${
            window.innerWidth <= 768
              ? "top-[50px] left-1/2 transform -translate-x-1/2 w-full px-2"
              : "top-[50px] left-[calc(50%+16px)]"
          } z-50`}
        >
          <CalendarRange
            handleDateSelect={(date) =>
              handleScheduleDate(date, showFromDateCalender ? "from" : "to")
            }
            fromDate={tempFromDate}
            toDate={tempToDate}
            handleCancel={handleCancel}
            handleDone={handleDone}
            disableCancel={!isChanged}
          />
        </div>
      )}
    </div>
  );
};

export default CalendarButton;
