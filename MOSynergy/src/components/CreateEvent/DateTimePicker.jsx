import { ICONS } from "../../constants/icons";

export default function DateTimePicker({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  isAllDayEvent,
  handleAllDayEventChange,
  handleCalendarOpen,
  handleTimeDropdownOpen,
  handleTimeInput,
  handleTimeEnter,
  enforceValidTime,
  validationErrors,
  removeValidationError,
  setValidationErrors,
}) {
  return (
    <>
      <div className="flex items-center justify-between mb-4 mt-4">
        <span className="text-lg font-semibold">Set Time</span>
        <label className="flex items-center">
          <div className="group grid size-4 grid-cols-1">
            <input
              id="Cc"
              name="Cc"
              checked={isAllDayEvent}
              type="checkbox"
              aria-describedby="Cc-description"
              className="col-start-1 row-start-1 appearance-none rounded border border-gray-300 
                          bg-white checked:border-black checked:bg-black indeterminate:border-indigo-600 
                          indeterminate:bg-indigo-600 focus-visible:outline focus-visible:outline-2 
                          focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300 
                          disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto"
              onChange={(e) => handleAllDayEventChange(e.target.checked)}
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
          </div>{" "}
          <span className="pl-2 mr-2 font-bold">All Day Event</span>
        </label>
      </div>
      <hr className="my-2 border-primary-mogrey" />

      <div className="w-full space-y-4">
        <div className="flex gap-2">
          <div className="w-full">
            <label className="block font-lato text-sm mb-1">Start Date</label>
            <div
              className="flex items-center gap-2 border-b border-primary-mogrey"
              onClick={(e) => {
                handleCalendarOpen("startDate", e);
                setValidationErrors((prev) =>
                  removeValidationError(prev, "startDate")
                );
              }}
            >
              <ICONS.CALENDAR className="w-4 h-4" />
              <input
                type="text"
                placeholder="Wednesday, 27 November, 2024"
                value={
                  startDate
                    ? new Date(startDate)
                        .toLocaleDateString("en-US", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                        .replace(",", ",")
                    : ""
                }
                onChange={() => {}}
                readOnly
                className={`h-[40px] font-semibold font-lato
                ${isAllDayEvent ? `w-[25rem]` : `w-[11rem]`} bg-transparent`}
              />
              {validationErrors.startDate && (
                <p className="text-xs font-lato text-primary-moSred">
                  {validationErrors.startDate}
                </p>
              )}
            </div>
          </div>

          {!isAllDayEvent && (
            <div className="w-full">
              <label className="block font-lato text-sm mb-1">Start Time</label>
              <div
                className="flex items-center gap-2 border-b border-primary-mogrey"
                onClick={(e) => {
                  e.preventDefault();
                  handleTimeDropdownOpen("startTime", e);
                  setValidationErrors((prev) =>
                    removeValidationError(prev, "startTime")
                  );
                }}
              >
                <ICONS.CLOCKICON className="w-4 h-4" />
                <input
                  type="text"
                  placeholder="09:00 AM"
                  value={startTime ? startTime.toLowerCase() : ""}
                  onChange={(e) => handleTimeInput(e.target.value, "startTime")}
                  onKeyDown={(e) => handleTimeEnter(e, "startTime")}
                  onBlur={() => enforceValidTime("startTime")}
                  className="w-full font-semibold font-lato h-[40px] 
                                      bg-transparent p-2 focus:outline-none
                                       focus:border-primary rounded-none"
                />
              </div>
              {validationErrors.startTime && (
                <p className="text-sm w-full font-lato text-primary-moSred">
                  {validationErrors.startTime}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <div className="w-full">
            <label className="block font-lato text-sm mb-1">End Date</label>
            <div
              className="flex items-center gap-2 border-b border-primary-mogrey"
              onClick={(e) => {
                e.preventDefault();
                handleCalendarOpen("endDate", e);
                setValidationErrors((prev) =>
                  removeValidationError(prev, "endDate")
                );
              }}
            >
              <ICONS.CALENDAR className="w-4 h-4" />
              <input
                type="text"
                placeholder="Wednesday, 27 November, 2024"
                value={
                  endDate
                    ? new Date(endDate)
                        .toLocaleDateString("en-US", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                        .replace(",", ",")
                    : ""
                }
                onChange={() => {}}
                readOnly
                className={`h-[40px] font-semibold font-lato 
                ${isAllDayEvent ? `w-[25rem]` : `w-[11rem]`} bg-transparent`}
              />
              {validationErrors.endDate && (
                <p className="text-sm font-lato text-primary-moSred">
                  {validationErrors.endDate}
                </p>
              )}
            </div>
          </div>

          {!isAllDayEvent && (
            <div className="w-full">
              <label className="block font-lato text-sm mb-1">End Time</label>
              <div
                className="flex items-center gap-2 border-b border-primary-mogrey"
                onClick={(e) => {
                  handleTimeDropdownOpen("endTime", e);
                  setValidationErrors((prev) =>
                    removeValidationError(prev, "endTime")
                  );
                }}
              >
                <ICONS.CLOCKICON className="w-4 h-4" />
                <input
                  type="text"
                  placeholder="06:00 PM"
                  value={endTime ? endTime.toLowerCase() : ""}
                  onChange={(e) => handleTimeInput(e.target.value, "endTime")}
                  onKeyDown={(e) => handleTimeEnter(e, "endTime")}
                  onBlur={() => enforceValidTime("endTime")}
                  className="w-full font-semibold font-lato h-[40px] 
                                      bg-transparent p-2 focus:outline-none 
                                      focus:border-primary rounded-none"
                />
              </div>
              {validationErrors.endTime && (
                <p className="text-sm font-lato text-primary-moSred">
                  {validationErrors.endTime}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
