export const REPEAT_OPTIONS = (() => {
  const today = new Date();

  const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const currentDayOfWeek = daysOfWeek[today.getDay()];

  const currentDayOfMonth = today.getDate();

  const firstWednesday = new Date(today.getFullYear(), today.getMonth(), 1);
  firstWednesday.setDate(1 + ((3 - firstWednesday.getDay() + 7) % 7));

  return [
    { id: "Never", name: "Never" },
    { id: "Every Day", name: "Every Day" },
    { id: `Every ${currentDayOfWeek}`, name: `Every ${currentDayOfWeek}` },
    { id: "Every Workday", name: "Every Workday" },
    {
      id: `Day ${currentDayOfMonth} of every month`,
      name: `Day ${currentDayOfMonth} of every month`,
    },
    {
      id: "Every first Wednesday",
      name: `Every first Wednesday`,
    },
    { id: "Every day of the week", name: "Every day of the week" },
    { id: "Every first day of the week", name: "Every first day of the week" },
    {
      id: "Every first day of the month",
      name: "Every first day of the month",
    },
  ];
})();

export const ALERT_OPTIONS = [
  { id: 0, name: "None" },
  { id: 1, name: "At the time of Event" },
  { id: 5, name: "5 Minutes Before" },
  { id: 10, name: "10 Minutes Before" },
  { id: 15, name: "15 Minutes Before" },
  { id: 30, name: "30 Minutes Before" },
  { id: 45, name: "45 Minutes Before" },
  { id: 60, name: "1 Hour Before" },
  { id: 120, name: "2 Hours Before" },
  { id: 1440, name: "1 Day Before" },
  { id: 10080, name: "1 Week Before" },
];

export const SHOW_AS_OPTIONS = [
  { id: "busy", name: "Busy" },
  { id: "free", name: "Free" },
  { id: "tentative", name: "Tentative" },
  { id: "outofoffice", name: "Out of Office" },
  { id: "workingElseWhere", name: "Working Elsewhere" },
];

export const PRIORITY_OPTIONS = [
  {
    id: "None",
    name: "None",
    selected: false,
    color: "bg-primary-moSdarkGrey",
    secondaryColor: "bg-primary-moSlightGrey",
  },
  {
    id: "High Priority",
    name: "High Priority",
    selected: false,
    color: "bg-primary-moSred",
    secondaryColor: "bg-primary-moSlightRed",
  },
  {
    id: "Low Priority",
    name: "Low Priority",
    selected: false,
    color: "bg-primary-moSgreen",
    secondaryColor: "bg-primary-moSlightGreen",
  },
];
