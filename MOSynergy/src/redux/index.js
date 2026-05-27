import { configureStore } from "@reduxjs/toolkit";
import eventsReducer from "./slices/EventsSlice";
import tabReducer from "./slices/Tabslice";
import companiesReducer from "./slices/CompanySlice";
import departmentsReducer from "./slices/DepartmentSlice";
import employeeReducer from "./slices/EmployeeSlice";
import commonDataReducer from "./slices/CommonDataSlice";
import employeeSearchReducer from "./slices/SearchEmployeeSlice";
import userDataReducer from "./slices/UserSlice";
import calendarReducer from "./slices/CalendarSlice";
import filtersReducer from "./slices/ExploreFilterSlice";
import chatReducer from "./slices/ChatSlice";
import meetingReducer from "./slices/MeetingSlice";
import dashboardReducer from "./slices/DashboardSlice";
import attachmentsReducer from "./slices/AttachmentSlice";
import { setupInterceptors } from "../services/api_service";
import dasboardFilterReducer from "./slices/DashboardFilterSlice";
import headerTabReducer from "./slices/HeaderTabSlice";
import eventCreationReducer from './slices/EventCreationSlice';

const store = configureStore({
  reducer: {
    events: eventsReducer,
    calendarTabs: tabReducer,
    companies: companiesReducer,
    departments: departmentsReducer,
    employees: employeeReducer,
    commonData: commonDataReducer,
    employeeSearch: employeeSearchReducer,
    user: userDataReducer,
    calendar: calendarReducer,
    filters: filtersReducer,
    chat: chatReducer,
    meeting: meetingReducer,
    dashboard: dashboardReducer,
    attachment: attachmentsReducer,
    dashboardFilter: dasboardFilterReducer,
    headerTabs: headerTabReducer,
    eventCreation: eventCreationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }),
});

setupInterceptors(store);

export default store;
