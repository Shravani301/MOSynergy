import React, { useRef, useEffect, useState } from "react";

const CalendarRange = ({
  handleDateSelect,
  fromDate,
  toDate,
  handleCancel,
  handleDone,
  disableCancel,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dragStartDate, setDragStartDate] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredDate, setHoveredDate] = useState(null);

  const calendarRef = useRef(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        handleCancel();
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [handleCancel]);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getMonthDays = () => {
    const startOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    const endOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    );

    const daysInMonth = [];
    const startDay = startOfMonth.getDay();
    const prevMonthEnd = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      0
    ).getDate();

    for (let i = startDay; i > 0; i--) {
      daysInMonth.push(
        new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - 1,
          prevMonthEnd - i + 1
        )
      );
    }

    for (let i = 1; i <= endOfMonth.getDate(); i++) {
      daysInMonth.push(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), i)
      );
    }

    const endDay = endOfMonth.getDay();
    for (let i = 1; i <= 6 - endDay; i++) {
      daysInMonth.push(
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i)
      );
    }

    return daysInMonth;
  };

  const handlePrevYear = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1)
    );
  };

  const handleNextYear = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1)
    );
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const handleMouseDown = (day) => {
    setDragStartDate(day);
    handleDateSelect(day);
    setIsDragging(true);
  };

  const handleMouseEnter = (day) => {
    if (isDragging) {
      setHoveredDate(day);
    }
  };

  const handleMouseUp = () => {
    if (hoveredDate) {
      handleDateSelect(dragStartDate, hoveredDate);
    }
    setDragStartDate(null);
    setIsDragging(false);
    setHoveredDate(null);
  };

  const renderDay = (day) => {
    const isToday = day.toDateString() === today.toDateString();
    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
    const isFromDate = day.toDateString() === fromDate?.toDateString();
    const isToDate = day.toDateString() === toDate?.toDateString();
    const isInRange = fromDate && toDate && day >= fromDate && day <= toDate;

    const sixtyDaysAgo = new Date(today);
    sixtyDaysAgo.setDate(today.getDate() - 60);

    const isBeforeSixtyDays = day < sixtyDaysAgo;

    let dayClass =
      "flex items-center justify-center w-10 h-10 cursor-pointer transition-all";

    if (!isCurrentMonth || isBeforeSixtyDays) {
      dayClass += " text-gray-400 cursor-not-allowed";
    } else if (isFromDate || isToDate) {
      dayClass += " bg-primary-moSpurple text-white font-bold rounded-full";
    } else if (isInRange) {
      dayClass += " bg-primary-moSpurple bg-opacity-10 text-black";
    } else if (isToday) {
      dayClass += " bg-black text-white font-bold rounded-full";
    } else {
      dayClass += " text-black hover:bg-gray-200";
    }

    return (
      <div
        key={day}
        className={dayClass}
        onMouseDown={() => handleMouseDown(day)}
        onMouseEnter={() => handleMouseEnter(day)}
        onMouseUp={handleMouseUp}
      >
        {day.getDate()}
      </div>
    );
  };

  return (
    <div
      ref={calendarRef}
      className="w-[90vw] sm:w-[352px] h-[430px] bg-white rounded-[8px] shadow-lg p-4 flex flex-col shrink-0"
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevYear}
            className="text-black text-[16px] font-lato font-bold"
          >
            &lt;
          </button>
          <span className="text-center text-black text-[16px] font-lato font-bold leading-normal capitalize w-[40px] h-[22px]">
            {currentDate.getFullYear()}
          </span>
          <button
            onClick={handleNextYear}
            className="text-black text-[16px] font-lato font-bold"
          >
            &gt;
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="bg-white-300 p-2 rounded-full text-gray-700 hover:bg-white-400"
          >
            &lt;
          </button>
          <span className="text-lg font-semibold text-gray-800">
            {currentDate.toLocaleString("default", { month: "long" })}
          </span>
          <button
            onClick={handleNextMonth}
            className="bg-white-300 p-2 rounded-full text-gray-700 hover:bg-white-400"
          >
            &gt;
          </button>
        </div>
      </div>

      <div className="w-[320px] h-[1px] bg-gray-300 mb-3 self-center" />

      <div className="grid grid-cols-7 gap-0 text-center text-gray-600 text-sm mb-1">
        {days.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center h-[240px]">
        {getMonthDays().map((day) => renderDay(day))}
      </div>

      <div className="flex justify-between mt-6 items-center gap-2">
        <button
          onClick={handleCancel}
          disabled={disableCancel}
          className={`flex items-center justify-center w-[152px] h-[40px] rounded-lg 
         ${
           disableCancel
             ? "bg-gray-300 text-gray-500 cursor-not-allowed"
             : "bg-gray-200 text-black hover:bg-gray-300"
         }`}
        >
          Cancel
        </button>

        <button
          onClick={handleDone}
          className="flex items-center justify-center w-[152px] h-[40px] 
          bg-black text-white rounded-lg hover:bg-gray-700"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default CalendarRange;
