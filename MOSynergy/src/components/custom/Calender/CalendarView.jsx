import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
  useLayoutEffect,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  setSelectedDate,
  resetToToday,
  setCurrentMonth,
} from "../../../redux/slices/CalendarSlice";
import CalendarHeader from "./CalendarHeader";
import CalendarDays from "./CalendarDay";
import { ICONS } from "../../../constants/icons";

export const CalendarView = ({ handleRefresh }) => {
  const dispatch = useDispatch();
  const calendarRef = useRef(null);

  const rawSelectedDate = useSelector((state) => state.calendar.selectedDate);
  const rawCurrentMonth = useSelector((state) => state.calendar.selectedMonth);
  const selectedMonth = useMemo(
    () => (rawCurrentMonth ? new Date(rawCurrentMonth) : new Date()),
    [rawCurrentMonth]
  );

  const selectedDate = useMemo(
    () => (rawSelectedDate ? new Date(rawSelectedDate) : null),
    [rawSelectedDate]
  );

  const [isMobile, setIsMobile] = useState(
    Math.min(window.innerWidth, window.outerWidth) < 1280
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [showGoBackButton, setShowGoBackButton] = useState(false);

  const generateDates = () => {
    const dates = [];
    const startDate = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth(),
      1
    );
    const endDate = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth() + 1,
      0
    );

    for (let i = startDate.getDate(); i <= endDate.getDate(); i++) {
      const date = new Date(
        selectedMonth.getFullYear(),
        selectedMonth.getMonth(),
        i
      );
      dates.push(date);
    }

    return dates;
  };

  const handleDateClick = (date) => {
    dispatch(setSelectedDate(date.toISOString()));
    if (isMobile) setIsExpanded(true);
  };

  const handlePrevMonth = () => {
    handleRefresh();
    const newMonth = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth() - 1,
      1
    );
    dispatch(setCurrentMonth(newMonth.toISOString()));
  };

  const handleNextMonth = () => {
    handleRefresh();
    const newMonth = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth() + 1,
      1
    );
    dispatch(setCurrentMonth(newMonth.toISOString()));
  };

  const handleGoBackToToday = () => {
    handleRefresh();
    const today = new Date();
    dispatch(resetToToday());
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  useEffect(() => {
    if (!selectedDate) return;
    const today = new Date();
    const selectedDateMonth = selectedDate.getMonth();
    const selectedDateYear = selectedDate.getFullYear();
    const currentMonth = selectedMonth.getMonth();
    const currentYear = selectedMonth.getFullYear();
    if (
      selectedDateMonth !== currentMonth ||
      selectedDateYear !== currentYear
    ) {
      const newDate =
        currentMonth === today.getMonth() && currentYear === today.getFullYear()
          ? today
          : new Date(currentYear, currentMonth, 1);
      dispatch(setSelectedDate(newDate.toISOString()));
    }
  }, [selectedMonth, selectedDate, dispatch]);

  const dates = generateDates();

  useLayoutEffect(() => {
    const handleResize = () => {
      setIsMobile(Math.min(window.innerWidth, window.outerWidth) < 1280);
      setShowGoBackButton(
        selectedDate &&
          new Date(selectedDate).toDateString() !== new Date().toDateString()
      );
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [selectedDate]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener("mousedown", handleOutsideClick);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
    }

    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isExpanded]);

  return (
    <>
      {isMobile ? (
        <div
          className="flex flex-col w-full bg-primary-moWhite 
        sticky z-20 flex-grow"
        >
          <div
            className="w-full overflow-x-auto scrollbar-none p-2 ml-0 
          border border-[rgba(221, 221, 221, 1)]"
          >
            <div className={`w-[20%] flex items-start justify-start ml-2 p-1`}>
              <div className="flex items-center space-x-2 ml-4 mb-2 mt-2">
                <button
                  onClick={handlePrevMonth}
                  className="text-black text-xl font-bold"
                >
                  &lt;
                </button>
                <h2 className="text-black font-semibold text-lg">
                  {selectedMonth.toLocaleString("default", { month: "short" })}
                </h2>
                <h2 className="text-black font-semibold text-md ml-2">
                  {selectedMonth.toLocaleString("default", { year: "numeric" })}
                </h2>
                <button
                  onClick={handleNextMonth}
                  className="text-black text-xl font-bold"
                >
                  &gt;
                </button>
              </div>
            </div>

            <CalendarDays
              dates={dates}
              selectedDate={selectedDate}
              handleDateClick={handleDateClick}
            />
          </div>
          {showGoBackButton && (
            <div
              className="flex items-center text-primary-moSblue gap-2 
              justify-center p-4 bg-white"
              onClick={handleGoBackToToday}
            >
              <ICONS.GOBACK className="w-4 h-4" />
              <span>Go Back to Today</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col md:flex-row w-full bg-primary-moWhite">
          <div
            className={`flex items-center justify-center 
              border border-[rgba(221, 221, 221, 1)] p-1`}
          >
            <CalendarHeader
              selectedMonth={selectedMonth}
              handlePrevMonth={handlePrevMonth}
              handleNextMonth={handleNextMonth}
            />
          </div>
          <div
            className="w-full h-fit overflow-x-auto scrollbar-none p-2 md:p-1 ml-0 border 
          border-[rgba(221, 221, 221, 1)]"
          >
            <CalendarDays
              dates={dates}
              selectedDate={selectedDate}
              handleDateClick={handleDateClick}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CalendarView;
