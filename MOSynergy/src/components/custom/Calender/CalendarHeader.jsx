import React from "react";
import { ICONS } from "../../../constants/icons";

const CalendarHeader = ({
  selectedMonth,
  handlePrevMonth,
  handleNextMonth,
}) => {
  return (
    <div className="flex justify-between items-center w-full">
      <ICONS.CALENDARLEFT
        className="cursor-pointer w-6 h-3"
        onClick={handlePrevMonth}
      />
      <div className="flex items-center h-fit w-fit">
        <span className="text-md font-semibold text-lg md:text-md">
          {selectedMonth.toLocaleDateString("en-US", {
            month: "short",
          })}
        </span>
        <span className="text-md ml-2 font-semibold text-md md:text-md ">
          {selectedMonth.toLocaleDateString("en-US", {
            year: "numeric",
          })}
        </span>
      </div>

      <ICONS.CALENDARIGHT
        className="cursor-pointer w-6 h-3"
        onClick={handleNextMonth}
      />
    </div>
  );
};

export default CalendarHeader;
