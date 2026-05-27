/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import CalendarGrid from "./CalendarGrid";
import Dropdown from "../custom/CustomDropdown/Dropdown";
import CustomInputField from "../custom/CustomInput/CustomInputField";
import CustomButton from "../custom/CustomButton";

const CustomRecurrenceModal = ({ isOpen, onClose, onSubmit }) => {
  const [startDate, setStartDate] = useState("");
  const [repeatEvery] = useState(1);
  const [calendarPosition, setCalendarPosition] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [repeatUnit, setRepeatUnit] = useState("Day");
  const [endDate, setEndDate] = useState("");
  const [selectedWeekDays, setSelectedWeekDays] = useState([]);
  const [monthlyOption, setMonthlyOption] = useState("onDay");
  const [monthlyWeekNum, setMonthlyWeekNum] = useState("First");
  const [monthlyWeekDay, setMonthlyWeekDay] = useState("Monday");
  const [monthlyDay, setMonthlyDay] = useState(1);
  const [weekNumbers, setWeekNumbers] = useState([
    { id: "1", label: "First" },
    { id: "2", label: "Second" },
    { id: "3", label: "Third" },
    { id: "4", label: "Fourth" },
    { id: "5", label: "Fifth" },
    { id: "6", label: "Last" },
  ]);

  const [weekDaysFull, setWeekDaysFull] = useState([
    { id: "1", label: "Monday" },
    { id: "2", label: "Tuesday" },
    { id: "3", label: "Wednesday" },
    { id: "4", label: "Thursday" },
    { id: "5", label: "Friday" },
    { id: "6", label: "Saturday" },
    { id: "7", label: "Sunday" },
  ]);

  const [repeat, setRepeat] = useState([
    { id: "1", label: "Day" },
    { id: "2", label: "Week" },
    { id: "3", label: "Month" },
  ]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const handleCalendarOpen = (field, event) => {
    setSelectedField(field);
    const rect = event?.target?.getBoundingClientRect();
    setCalendarPosition({
      top: rect?.bottom + window.scrollY + 5,
      left: rect?.left + window.scrollX,
    });
    setIsCalendarOpen(true);
  };

  const handleWeekDayToggle = (day) => {
    setSelectedWeekDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  // const handleSubmit = () => {
  //   const recurrenceData = {
  //     startDate,
  //     repeatEvery,
  //     repeatUnit,
  //     endDate,
  //     ...(repeatUnit === "Week" && { selectedWeekDays }),
  //     ...(repeatUnit === "Month" && {
  //       monthlyOption,
  //       ...(monthlyOption === "onDay"
  //         ? { monthlyDay }
  //         : { monthlyWeekNum, monthlyWeekDay }),
  //     }),
  //   };
  //   onSubmit(recurrenceData);
  // };

  const isDateInRange = (date) => {
    if (selectedDates.length === 2) {
      const [start, end] = selectedDates.sort((a, b) => a - b);
      return date >= start && date <= end;
    }
    return false;
  };

  const handleDateSelect = (date) => {
    if (selectedField === "startDate") {
      setStartDate(
        date.toLocaleDateString("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
      setSelectedDates([date]);
    } else if (selectedField === "endDate") {
      setEndDate(
        date.toLocaleDateString("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
      setSelectedDates((prevDates) => [...prevDates, date]);
    }
  };

  const handleRepeat = (option) => {
    setRepeatUnit(option.label);
  };

  return (
    isOpen && (
      <div className="fixed -top-1/4 inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg w-[480px] h-auto min-h-[390px] p-6 relative">
          <h2 className="text-xl font-semibold mb-4">Set Custom Recurrence</h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center w-full gap-4">
              <div className="flex flex-col">
                <label className="block text-sm font-medium mb-1">
                  Start Date
                </label>
                <div
                  className="relative"
                  onClick={(e) => handleCalendarOpen("startDate", e)}
                >
                  <CustomInputField
                    placeholder="Select start date"
                    borderStyle="border-solid border-[1px]"
                    value={startDate}
                    backgroundColor="bg-primary-moSlightGrey"
                    borderColor="border-primay-mogrey"
                    borderRadius="12px"
                    height="48px"
                    width="140px"
                    className="w-full pl-10"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="block text-sm font-medium mb-1">
                  Repeat Every
                </label>
                <div className="flex items-center gap-2">
                  <CustomInputField
                    placeholder="1"
                    borderStyle="border-solid border-[1px]"
                    value={startDate}
                    backgroundColor="bg-primary-moSlightGrey"
                    borderColor="border-primay-mogrey"
                    borderRadius="12px"
                    height="48px"
                    width="48px"
                    className="pl-3"
                  />
                  <div className="">
                    <Dropdown
                      options={repeat}
                      onOptionsChange={setRepeat}
                      placeholder="Day"
                      width="w-[140px]"
                      borderColor="border-primay-mogrey"
                      borderWidth="border"
                      borderRadius="rounded-xl"
                      handleClick={handleRepeat}
                      backgroundColor="bg-primary-moSlightGrey"
                      allowOptionAddition={false}
                    />
                  </div>
                </div>
              </div>
            </div>

            {repeatUnit === "Week" && (
              <div className="mt-4">
                <div className="flex gap-2">
                  {weekDays.map((day) => (
                    <button
                      key={day}
                      onClick={() => handleWeekDayToggle(day)}
                      className={`w-full h-10 rounded-full ${
                        selectedWeekDays.includes(day)
                          ? "bg-primary-mogrey text-black border border-black w-12 h-12 rounded-md"
                          : "text-primary-moSdarkGrey"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {repeatUnit === "Month" && (
              <div className="mt-4 space-y-4">
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="monthlyOption"
                      checked={monthlyOption === "onDay"}
                      onChange={() => setMonthlyOption("onDay")}
                      className="mr-2"
                    />
                    On Day
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="monthlyOption"
                      checked={monthlyOption === "onThe"}
                      onChange={() => setMonthlyOption("onThe")}
                      className="mr-2"
                    />
                    On the
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  <CustomInputField
                    placeholder="1"
                    borderStyle="border-solid border-[1px]"
                    value={monthlyDay}
                    backgroundColor="bg-primary-moSlightGrey"
                    borderColor="border-primay-mogrey"
                    borderRadius="12px"
                    height="48px"
                    disabled={monthlyOption === "onThe"}
                    handleClick={(e) => setMonthlyDay(e.target.value)}
                    width="48px"
                    className="pl-3"
                  />

                  <Dropdown
                    options={weekNumbers}
                    onOptionsChange={setWeekNumbers}
                    placeholder="First"
                    width="w-[140px]"
                    disabled={monthlyOption === "onDay"}
                    borderColor="border-primay-mogrey"
                    borderWidth="border"
                    borderRadius="rounded-xl"
                    handleClick={(e) => setMonthlyWeekNum(e?.target?.value)}
                    backgroundColor="bg-primary-moSlightGrey"
                    allowOptionAddition={false}
                  />

                  <Dropdown
                    options={weekDaysFull}
                    onOptionsChange={setWeekDaysFull}
                    placeholder="Monday"
                    width="w-[140px]"
                    borderColor="border-primay-mogrey"
                    borderWidth="border"
                    disabled={monthlyOption === "onDay"}
                    borderRadius="rounded-xl"
                    handleClick={(e) => setMonthlyWeekDay(e?.target?.value)}
                    backgroundColor="bg-primary-moSlightGrey"
                    allowOptionAddition={false}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">End Date</label>
              <div
                className="relative"
                onClick={(e) => handleCalendarOpen("endDate", e)}
              >
                <CustomInputField
                  placeholder="Select end date"
                  borderStyle="border-solid border-[1px]"
                  value={endDate}
                  backgroundColor="bg-primary-moSlightGrey"
                  borderColor="border-primay-mogrey"
                  borderRadius="12px"
                  height="48px"
                  width="140px"
                  className="w-full pl-10"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-6">
            <CustomButton
              label="Cancel"
              txtClr="text-black"
              handleClick={onClose}
              bgClr="bg-white"
              btnWidth="w-[212px]"
              btnHeight="h-[48px]"
              borderColor="border-primary-mogrey"
            />
            <CustomButton
              label="Done"
              txtClr="text-white"
              bgClr="bg-black"
              btnWidth="w-[212px]"
              btnHeight="h-[48px]"
            />
          </div>

          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            onClick={onClose}
          >
            &times;
          </button>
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
      </div>
    )
  );
};

export default CustomRecurrenceModal;
