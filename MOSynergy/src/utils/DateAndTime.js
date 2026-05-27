export const generateTimeSlots = (
  startHour = 7,
  endHour = 7,
  interval = 30
) => {
  const timeSlots = [];
  let currentTime = startHour * 60;
  const endTime = endHour * 60 + 12 * 60;

  while (currentTime < endTime) {
    const hour = Math.floor(currentTime / 60);
    const minute = currentTime % 60;

    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
    const formattedMinute = minute < 10 ? `0${minute}` : minute;

    timeSlots.push(`${formattedHour}:${formattedMinute} ${ampm.toLowerCase()}`);

    currentTime += interval;
  }

  return timeSlots;
};

export const getStartOfWeek = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  today.setDate(diff);
  today.setHours(0, 0, 0, 0);
  return today;
};

export const getWeekDays = (currentWeekStart) => {
  if (
    !currentWeekStart ||
    !(currentWeekStart instanceof Date) ||
    isNaN(currentWeekStart)
  ) {
    return [];
  }
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(currentWeekStart);
    dayDate.setDate(currentWeekStart.getDate() + i);
    const date = dayDate.getDate();
    weekDays.push({ day: days[i], date });
  }

  return weekDays;
};

export const formatEventDateone = (startDate, endDate, ifAllDay = false) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const optionsDate = { weekday: "short", day: "numeric", month: "short" };
  const optionsTime = { hour: "numeric", minute: "2-digit", hour12: true };

  const formattedStartDate = start.toLocaleDateString("en-GB", optionsDate);
  const formattedEndDate = end.toLocaleDateString("en-GB", optionsDate);

  const formattedStartTime = start
    .toLocaleTimeString("en-US", optionsTime)
    .replace("AM", "am")
    .replace("PM", "pm");
  const formattedEndTime = end
    .toLocaleTimeString("en-US", optionsTime)
    .replace("AM", "am")
    .replace("PM", "pm");

  if (ifAllDay) {
    return formattedStartDate === formattedEndDate
      ? `${formattedStartDate}, ${start.getFullYear()}`
      : `${formattedStartDate} - ${formattedEndDate}, ${start.getFullYear()}`;
  }

  if (formattedStartDate === formattedEndDate) {
    return `${formattedStartDate}, ${start.getFullYear()} | ${formattedStartTime} - ${formattedEndTime}`;
  }

  return `${formattedStartDate} - ${formattedEndDate}, ${start.getFullYear()} | ${formattedStartTime} - ${formattedEndTime}`;
};

export const formatEventDate = (startDate, endDate, ifAllDay = false) => {
  const optionsDate = { day: "2-digit", month: "short", year: "numeric" };
  const optionsTime = { hour: "numeric", minute: "2-digit", hour12: true };
  const formattedStart = new Date(startDate).toLocaleDateString(
    "en-GB",
    optionsDate
  );
  const formattedEnd = new Date(endDate).toLocaleDateString(
    "en-GB",
    optionsDate
  );
  const fixDateFormat = (dateString) => {
    const [day, month, year] = dateString.split(" ");
    return `${day} ${month} ${year}`;
  };
  const finalStart = fixDateFormat(formattedStart);
  const finalEnd = fixDateFormat(formattedEnd);

  if (ifAllDay) {
    return finalStart === finalEnd ? finalStart : `${finalStart} - ${finalEnd}`;
  }

  return {
    date: finalStart,
    time: `${new Date(startDate).toLocaleTimeString("en-US", optionsTime).toLowerCase()} - 
           ${new Date(endDate).toLocaleTimeString("en-US", optionsTime).toLowerCase()}`,
  };
};

export const formatDateToISOstring = (date) => {
  const adjustedDate = new Date(date);
  const timezoneOffset = adjustedDate.getTimezoneOffset() * 60000;
  const localDate = new Date(adjustedDate.getTime() - timezoneOffset);
  return localDate.toISOString().split(".")[0];
};

export const getDateAfter31Days = (date) => {
  const futureDate = new Date(date);
  futureDate.setDate(futureDate.getDate() + 31);
  futureDate.setHours(23, 59, 59, 999);
  return futureDate;
};

export const getCurrentMonthRange = (selectedMonth) => {
  const date = selectedMonth ? new Date(selectedMonth) : new Date();
  const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  startOfMonth.setHours(0, 0, 0, 0);
  const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);
  const formatDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
  };

  return {
    start: formatDate(startOfMonth),
    end: formatDate(endOfMonth),
  };
};
