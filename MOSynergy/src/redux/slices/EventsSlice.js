import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";
import { toast } from "react-toastify";

export const fetchEventById = createAsyncThunk(
  "fetchEventById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`api/Event/GetEventById/${id}`);
      let parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      toast.error("Failed to fetch event details");
      return rejectWithValue(
        error.response?.data || `Failed to fetch event with ID ${id}`
      );
    }
  }
);

export const getEventsByICaluidAndMasterSeriesICalUid = createAsyncThunk(
  "getEventsByICaluidAndMasterSeriesICalUid",
  async (
    { iCalUid, masterSeriesICalUid, startDate, endDate },
    { rejectWithValue }
  ) => {
    try {
      let queryParams = new URLSearchParams({
        iCalUid: encodeURIComponent(iCalUid),
        startDate: startDate,
        endDate: endDate,
      });

      if (masterSeriesICalUid) {
        queryParams.append(
          "masterSeriesICalUid",
          encodeURIComponent(masterSeriesICalUid)
        );
      }

      const response = await axiosInstance.get(
        `api/Event/GetEventsByICaluidAndMasterSeriesICalUid?${queryParams.toString()}`
      );

      let parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      toast.error("Failed to fetch event details");
      return rejectWithValue(
        error.response?.data || "Failed to fetch event details"
      );
    }
  }
);

export const createEvent = createAsyncThunk(
  "createEventForExternal",
  async (eventData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/EventDetails/CreateEventForExternal`,
        eventData
      );
      const parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to create event");
    }
  }
);

export const createEventforInternal = createAsyncThunk(
  "createEventforInternal",
  async (eventData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/EventDetails/CreateEventForInternal`,
        eventData
      );
      const parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to create event");
    }
  }
);

export const cancelEvent = createAsyncThunk(
  "cancelEvent",
  async ({ id, eventType }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        "api/EventDetails/CancelEvent",
        null,
        {
          params: { id, eventType },
          paramsSerializer: (params) => {
            const searchParams = new URLSearchParams();
            if (params.id) searchParams.append("id", params.id);
            if (params.eventType)
              searchParams.append("eventType", params.eventType);
            return searchParams.toString();
          },
        }
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to cancel the event"
      );
    }
  }
);

export const updateRsvp = createAsyncThunk(
  "RSVPResponse",
  async ({ eventId, action, sendResponse }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/EventDetails/RSVPResponse`,
        null,
        {
          params: { eventId, action, sendResponse },
        }
      );
      if (response.status === 200 && response.data?.success !== false) {
        return response.data;
      }
      throw new Error(response.data?.message || "RSVP update failed!");
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update RSVP");
    }
  }
);

export const fetchEventsForCalendar = createAsyncThunk(
  "fetchEventsForCalendar",
  async (
    { StartDate, EndDate, isDirty = false } = {},
    { rejectWithValue, getState }
  ) => {
    try {
      const { userEmail } = getState().user;
      const requesterEmail = userEmail;

      const filters = JSON.stringify({
        StartDate,
        EndDate,
        RequesterEmail: requesterEmail,
      });

      let cacheKey = `calendarEvents_${btoa(filters)}`;
      let lastFetchedKey = `calendarEventsTimestamp_${btoa(filters)}`;
      let cachedData = sessionStorage.getItem(cacheKey);
      let lastFetched = sessionStorage.getItem(lastFetchedKey);
      let now = Date.now();
      let refreshInterval = 1 * 60 * 1000;
      let isWithinTtl = now - parseInt(lastFetched, 10) < refreshInterval;

      if (!isDirty && cachedData && lastFetched && isWithinTtl) {
        return JSON.parse(cachedData);
      }

      await new Promise((resolve) => setTimeout(resolve, 3000));

      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => {
          if (cachedData) {
            console.warn("API request timed out. Returning cached data.");
            resolve(JSON.parse(cachedData));
          }
        }, 20000);
      });

      const apiCallPromise = axiosInstance.get(
        `api/Event/GetEventsForCalender`,
        {
          params: { StartDate, EndDate, RequesterEmail: requesterEmail },
          paramsSerializer: (params) => {
            const searchParams = new URLSearchParams();
            if (params.StartDate)
              searchParams.append("StartDate", params.StartDate);
            if (params.EndDate) searchParams.append("EndDate", params.EndDate);
            if (params.RequesterEmail)
              searchParams.append("RequesterEmail", params.RequesterEmail);
            return searchParams.toString();
          },
        }
      );

      const response = await Promise.race([apiCallPromise, timeoutPromise]);

      if (!response?.data) return JSON.parse(cachedData || "[]");

      const parsedData = JSON.parse(response.data.data);
      if (parsedData.statusCode === 200) {
        sessionStorage.setItem(cacheKey, response.data.data);
        sessionStorage.setItem(lastFetchedKey, now.toString());
        return parsedData;
      }

      return cachedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch calendar events"
      );
    }
  }
);

export const fetchEventsForExplore = createAsyncThunk(
  "fetchEventsForExplore",
  async (
    { StartDate, EndDate, isDirty = false } = {},
    { rejectWithValue, getState }
  ) => {
    try {
      const { userEmail } = getState().user;
      const requesterEmail = userEmail;

      const filters = JSON.stringify({
        StartDate,
        EndDate,
        RequesterEmail: requesterEmail,
      });

      let cacheKey = `eventsForRangeCache_${btoa(filters)}`;
      let lastFetchedKey = `eventsForRangeTimestamp_${btoa(filters)}`;
      let cachedData = sessionStorage.getItem(cacheKey);
      let lastFetched = sessionStorage.getItem(lastFetchedKey);
      let now = Date.now();
      let refreshInterval = 3 * 60 * 1000;
      let isWithinTtl = now - parseInt(lastFetched, 10) < refreshInterval;

      if (!isDirty && cachedData && lastFetched && isWithinTtl) {
        return JSON.parse(cachedData);
      }

      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => {
          if (cachedData) {
            console.warn("API request timed out. Returning cached data.");
            resolve(JSON.parse(cachedData));
          }
        }, 20000);
      });

      const apiCallPromise = axiosInstance.get(
        `api/Event/GetEventsForExplore`,
        {
          params: { StartDate, EndDate, RequesterEmail: requesterEmail },
          paramsSerializer: (params) => {
            const searchParams = new URLSearchParams();
            if (params.StartDate)
              searchParams.append("StartDate", params.StartDate);
            if (params.EndDate) searchParams.append("EndDate", params.EndDate);
            if (params.RequesterEmail)
              searchParams.append("RequesterEmail", params.RequesterEmail);
            return searchParams.toString();
          },
        }
      );

      const response = await Promise.race([apiCallPromise, timeoutPromise]);

      if (!response?.data) return JSON.parse(cachedData || "[]");

      const parsedData = JSON.parse(response.data.data);
      if (parsedData.statusCode === 200) {
        sessionStorage.setItem(cacheKey, response.data.data);
        sessionStorage.setItem(lastFetchedKey, now.toString());
        return parsedData;
      } else {
        console.warn("Invalid response. Returning cached data.");
        return JSON.parse(cachedData || "[]");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch events for range"
      );
    }
  }
);

const eventsSlice = createSlice({
  name: "events",
  initialState: {
    eventDetails: {
      data: [],
      loading: false,
      error: null,
    },
    pastEvents: {
      data: [],
      loading: false,
      error: null,
    },
    createEvent: {
      data: [],
      loading: false,
      error: null,
    },
    createEventForInternal: {
      data: [],
      loading: false,
      error: null,
    },
    canceledEvent: {
      data: [],
      loading: false,
      error: null,
    },
    updateRsvp: {
      data: [],
      loading: false,
      success: null,
      error: null,
    },
    calendarEvents: {
      data: [],
      loading: false,
      error: null,
    },
    exploreEvents: {
      data: [],
      loading: false,
      error: null,
    },
    isDirty: false,
  },
  reducers: {
    markDirty: (state) => {
      state.isDirty = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventById.pending, (state) => {
        state.eventDetails.loading = true;
        state.eventDetails.error = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.eventDetails.loading = false;
        const data = action.payload?.data || {};

        state.eventDetails.data = {
          eventDetails: data.eventDetails || {},
          organiser: {
            name: data.eventDetails?.organiserName || "",
            designation: data.eventDetails?.organiserDesignation || "",
            email: data.eventDetails?.organiserEmail || "",
            department: data.eventDetails?.organiserDepartment || "",
          },
          attendees: data.attendees || [],
          clientDetails: data.clientDetails || [],
          eventRetryRequest: data.eventRetryRequest || [],
          eventRetryStatusId: data.eventRetryRequest || [],
          eventRetryTrail: data.eventRetryTrail || [],
          retryCount: data.retryCount || 0,
          eventId: data.eventDetails?.id || null,
          eventType: data.eventDetails?.eventType || null,
          title: data.eventDetails?.title || "",
          description: data.eventDetails?.description || "",
          isOptional: data.eventDetails?.isOptional || false,
          attachmentLinks: data.eventDetails?.attachmentLinks || [],
          frequency: data.eventDetails?.frequency || "",
          alertFrequency: data.eventDetails?.alertFrequency || 0,
          showAs: data.eventDetails?.showAs || "",
          priority: data.eventDetails?.priority || 0,
          startDate: data.eventDetails?.startDate || "",
          endDate: data.eventDetails?.endDate || "",
          location: data.eventDetails?.location || "",
          ifAllDay: data.eventDetails?.ifAllDay || false,
          isOnline: data.eventDetails?.isOnline || false,
          colourTag: data.eventDetails?.colourTag || "",
          isDeleted: data.eventDetails?.isDeleted || false,
          meetingLink: data.eventDetails?.meetingLink || "",
          meetingInviteId: data.eventDetails?.meetingInviteId || "",
        };
      })

      .addCase(fetchEventById.rejected, (state, action) => {
        state.eventDetails.loading = false;
        state.eventDetails.error = action?.payload;
      });
    builder
      .addCase(getEventsByICaluidAndMasterSeriesICalUid.pending, (state) => {
        state.eventDetails.loading = true;
        state.eventDetails.error = null;
      })
      .addCase(
        getEventsByICaluidAndMasterSeriesICalUid.fulfilled,
        (state, action) => {
          state.eventDetails.loading = false;
          const data = action.payload?.data || {};

          state.eventDetails.data = {
            eventDetails: data.eventDetails || {},
            organiser: {
              name: data.eventDetails?.organiserName || "",
              designation: data.eventDetails?.organiserDesignation || "",
              email: data.eventDetails?.organiserEmail || "",
              department: data.eventDetails?.organiserDepartment || "",
            },
            attendees: data.attendees || [],
            clientDetails: data.clientDetails || [],
            eventRetryRequest: data.eventRetryRequest || [],
            eventRetryStatusId: data.eventRetryRequest || [],
            eventRetryTrail: data.eventRetryTrail || [],
            retryCount: data.retryCount || 0,
            eventId: data.eventDetails?.id || null,
            eventType: data.eventDetails?.eventType || null,
            title: data.eventDetails?.title || "",
            description: data.eventDetails?.description || "",
            isOptional: data.eventDetails?.isOptional || false,
            attachmentLinks: data.eventDetails?.attachmentLinks || [],
            frequency: data.eventDetails?.frequency || "",
            alertFrequency: data.eventDetails?.alertFrequency || 0,
            showAs: data.eventDetails?.showAs || "",
            priority: data.eventDetails?.priority || 0,
            startDate: data.eventDetails?.startDate || "",
            endDate: data.eventDetails?.endDate || "",
            location: data.eventDetails?.location || "",
            ifAllDay: data.eventDetails?.ifAllDay || false,
            isOnline: data.eventDetails?.isOnline || false,
            colourTag: data.eventDetails?.colourTag || "",
            isDeleted: data.eventDetails?.isDeleted || false,
            meetingLink: data.eventDetails?.meetingLink || "",
            meetingInviteId: data.eventDetails?.meetingInviteId || "",
          };
        }
      )

      .addCase(
        getEventsByICaluidAndMasterSeriesICalUid.rejected,
        (state, action) => {
          state.eventDetails.loading = false;
          state.eventDetails.error = action?.payload;
        }
      );
    builder
      .addCase(createEvent.pending, (state) => {
        state.createEvent.loading = true;
        state.createEvent.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.createEvent.loading = false;
        state.createEvent.data = action.payload?.data;
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.createEvent.loading = false;
        state.createEvent.error = action?.payload;
      });
    builder
      .addCase(createEventforInternal.pending, (state) => {
        state.createEventForInternal.loading = true;
        state.createEventForInternal.error = null;
      })
      .addCase(createEventforInternal.fulfilled, (state, action) => {
        state.createEventForInternal.loading = false;
        state.createEventForInternal.data = action.payload?.data;
      })
      .addCase(createEventforInternal.rejected, (state, action) => {
        state.createEventForInternal.loading = false;
        state.createEventForInternal.error = action?.payload;
      });
    builder
      .addCase(cancelEvent.pending, (state) => {
        state.canceledEvent.loading = true;
        state.canceledEvent.error = null;
      })
      .addCase(cancelEvent.fulfilled, (state, action) => {
        state.canceledEvent.loading = false;
        if (action.payload?.isSuccess === false) {
          state.error = "Server error. Please try again later.";
          return;
        }
        state.canceledEvent.data = action.payload;
      })
      .addCase(cancelEvent.rejected, (state, action) => {
        state.canceledEvent.loading = false;
        state.canceledEvent.error = action.payload || "Something went wrong";
      });
    builder
      .addCase(updateRsvp.pending, (state) => {
        state.updateRsvp.loading = true;
        state.updateRsvp.error = null;
        state.updateRsvp.success = null;
      })
      .addCase(updateRsvp.fulfilled, (state, action) => {
        state.updateRsvp.loading = false;
        state.updateRsvp.success = action.payload;
      })
      .addCase(updateRsvp.rejected, (state, action) => {
        state.updateRsvp.loading = false;
        state.updateRsvp.error = action.payload;
        toast.error(action.payload || "Failed to update RSVP!");
      });
    builder
      .addCase(fetchEventsForCalendar.pending, (state) => {
        state.calendarEvents.loading = true;
        state.calendarEvents.error = null;
      })
      .addCase(fetchEventsForCalendar.fulfilled, (state, action) => {
        state.calendarEvents.loading = false;
        if (
          !action.payload ||
          !action.payload.data ||
          !Array.isArray(action.payload.data)
        ) {
          state.calendarEvents.error = "Invalid data format received.";
          return;
        }
        state.calendarEvents.data = action.payload.data.map((event) => {
          return {
            id: event.id || null,
            eventType: event.eventType || null,
            title: event.title || "Untitled Event",
            iCalUid: event.iCalUid || "",
            masterSeriesICalUid: event.masterSeriesICalUid || "",
            isOptional: event.isOptional || false,
            description: event.description || "",
            frequency: event.frequency || "",
            alertFrequency: event.alertFrequency || 0,
            showAs: event.showAs || "",
            priority: event.priority || 0,
            startDate: event.startDate || "",
            endDate: event.endDate || "",
            location: event.location || "",
            ifAllDay: event.ifAllDay,
            isOnline: event.isOnline || false,
            isDeleted: event.isDeleted,
            colourTag: event.colourTag || "",
            meetingLink: event.meetingLink || "",
            meetingInviteId: event.meetingInviteId || "",
            organiser: {
              name: event.organiserName || "Unknown",
              designation: event.organiserDesignation || "N/A",
              email: event.organiserEmail || "N/A",
              department: event.organiserDepartment || "N/A",
            },
            attendeeStatus: event.attendeeStatus || "Unknown",
            attendeeCount: event.attendeeCount || 0,
            attendeeNames: event.attendeeNames
              ? event.attendeeNames.split(", ").map((name) => name.trim())
              : [],
          };
        });

        state.isDirty = false;
      })
      .addCase(fetchEventsForCalendar.rejected, (state, action) => {
        state.calendarEvents.loading = false;
        state.calendarEvents.error =
          action?.payload || "Failed to fetch calendar events";
      });
    builder
      .addCase(fetchEventsForExplore.pending, (state) => {
        state.exploreEvents.loading = true;
        state.exploreEvents.error = null;
      })
      .addCase(fetchEventsForExplore.fulfilled, (state, action) => {
        state.exploreEvents.loading = false;
        if (
          !action.payload ||
          !action.payload.data ||
          !Array.isArray(action.payload.data)
        ) {
          state.exploreEvents.error = "Invalid data format received.";
          return;
        }
        state.exploreEvents.data = action.payload.data.map((event) => ({
          id: event.id || null,
          eventType: event.eventType || null,
          title: event.title || "Untitled Event",
          isOptional: event.isOptional || false,
          description: event.description || "",
          frequency: event.frequency || "",
          alertFrequency: event.alertFrequency || 0,
          showAs: event.showAs || "",
          priority: event.priority || 0,
          startDate: event.startDate || "",
          endDate: event.endDate || "",
          location: event.location || "",
          ifAllDay: event.ifAllDay || false,
          isOnline: event.isOnline || false,
          colourTag: event.colourTag || "",
          meetingLink: event.meetingLink || "",
          meetingInviteId: event.meetingInviteId || "",
          organiser: {
            name: event.organiserName || "Unknown",
            designation: event.organiserDesignation || "N/A",
            email: event.organiserEmail || "N/A",
            department: event.organiserDepartment || "N/A",
          },
          attendeeStatus: event.attendeeStatus || "Unknown",
          attendeeCount: event.attendeeCount || 0,
          attendeeNames: event.attendeeNames
            ? event.attendeeNames.split(", ").map((name) => name.trim())
            : [],
          clientNames: event.clientNames
            ? event.clientNames.split(", ").map((name) => name.trim())
            : [],
          clientDesignations: event.clientDesignations
            ? event.clientDesignations
                .split(", ")
                .map((designation) => designation.trim())
            : [],
          status: event.statusId,
          retryCount: event.retryCount,
          companyId: event.companyId,
          firstClientName: event.firstClientName,
          firstClientDesignation: event.firstClientDesignation,
        }));

        state.isDirty = false;
      })
      .addCase(fetchEventsForExplore.rejected, (state, action) => {
        state.exploreEvents.loading = false;
        state.exploreEvents.error =
          action?.payload || "Failed to fetch events for range";
      });
  },
});

export const { markDirty } = eventsSlice.actions;
export default eventsSlice.reducer;
