import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarView } from "../../components/custom/Calender/CalendarView";
import EventsCalendarView from "../../components/custom/EventsCalendar/EventsCalendarView";
import CalendarPopup from "../../components/custom/Calender/CalendarPopup";
import {
  fetchEventById,
  getEventsByICaluidAndMasterSeriesICalUid,
  fetchEventsForCalendar,
  markDirty,
} from "../../redux/slices/EventsSlice";
import { setSelectedDate } from "../../redux/slices/CalendarSlice";
import Loader from "../../components/custom/Loader/Loader";
import { getCurrentMonthRange } from "../../utils/DateAndTime";
import AlldayMobileView from "../../components/custom/Calender/AlldayMobileView";

const CalendarPage = () => {
  const dispatch = useDispatch();
  const isFirstRender = useRef(true);

  const [isMobileView, setIsMobileView] = useState(false);
  const [eventpopData, setEventPopData] = useState(null);
  const [view, setView] = useState("day");
  const [isChildEvent, setIsChildEvent] = useState(false);
  const [convertedData, setConvertedData] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const { data: events, loading: eventsLoading } = useSelector(
    (state) => state.events.calendarEvents
  );

  const { data: pastEventsData } = useSelector(
    (state) => state.events.pastEvents
  );

  const { isDirty } = useSelector((state) => state.events);
  const { data, loading: detailsLoading } = useSelector(
    (state) => state.events.eventDetails
  );
  const { selectedDate, selectedMonth } = useSelector(
    (state) => state.calendar
  );
  const activeTab = useSelector((state) => state.calendarTabs.activeTab);

  const handleRefresh = () => {
    setRefreshKey((prevKey) => prevKey + 1);
    dispatch(markDirty());
  };

  const convertEventData = (rawData) => {
    return rawData.map((item) => ({
      id: item.id,
      title: item.title,
      start: item.startDate,
      iCalUid: item.iCalUid,
      masterSeriesICalUid: item.masterSeriesICalUid,
      end: item.endDate,
      location: item.location,
      isOnline: item.isOnline || false,
      organiser: item.organiser || {},
      attendees: item.attendeeNames ? [...item.attendeeNames] : [],
      clientDetails: item.clientDetails || [],
      eventType: item?.eventType,
      meetingLink: item.meetingLink,
      priority: item.priority,
      status: item.isDeleted || false,
      colourTag: item.colourTag,
      ifAllDay: item.ifAllDay,
      attendeeCount: item.attendeeCount,
    }));
  };

  const handleClickEventsCard = (value) => {
    if (!value.id || value.id === 0) {
      if (value.iCalUid && value.start && value.end) {
        dispatch(
          getEventsByICaluidAndMasterSeriesICalUid({
            iCalUid: value.iCalUid,
            startDate: value.start,
            endDate: value.end,
            masterSeriesICalUid: value.masterSeriesICalUid || undefined,
          })
        );
        if (value?.masterSeriesICalUid) {
          setIsChildEvent(true);
        }
      } else {
        console.error(
          "Missing required parameters (iCalUid, startDate, or endDate) for getEventsByICaluidAndMasterSeriesICalUid"
        );
      }
    } else {
      setIsChildEvent(false);
      dispatch(fetchEventById(value.id));
    }
  };

  const handleClickSelecteddate = (date) => {
    dispatch(setSelectedDate(date.toISOString()));
    setConvertedData([]);
  };
  const handleCloseDetailView = () => {
    setEventPopData(null);
  };

  useEffect(() => {
    if (eventpopData) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [eventpopData]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (data && data.eventId) {
      setEventPopData(data);
    } else if (pastEventsData && pastEventsData.pastEvents) {
      setEventPopData(pastEventsData);
    }
  }, [data, pastEventsData]);

  useEffect(() => {
    if (activeTab === "daily") {
      setView("day");
    } else if (activeTab === "weekly") {
      setView("week");
    }
  }, [activeTab]);

  useEffect(() => {
    const { start, end } = getCurrentMonthRange(selectedMonth);
    dispatch(
      fetchEventsForCalendar({ StartDate: start, EndDate: end, isDirty })
    );
  }, [dispatch, refreshKey, isDirty, selectedMonth]);

  useEffect(() => {
    const isPageReload = sessionStorage.getItem("wasReloaded");
    if (isPageReload) {
      dispatch(markDirty());
      sessionStorage.removeItem("wasReloaded");
    }
    const handleBeforeUnload = (event) => {
      sessionStorage.setItem("wasReloaded", "true");
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [dispatch]);

  useEffect(() => {
    if (events) {
      const converted = convertEventData(events);
      setConvertedData(converted);
    }
  }, [events, selectedDate]);

  useLayoutEffect(() => {
    const handleResize = () => {
      setIsMobileView(Math.min(window.innerWidth, window.outerWidth) < 1280);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div
      className={`w-full flex flex-col pt-16  
      ${isMobileView ? "max-h-[93vh]" : "pb-0 max-h-full"}`}
    >
      {view === "day" && (
        <CalendarView
          handleClickSelecteddate={handleClickSelecteddate}
          handleRefresh={handleRefresh}
        />
      )}
      <div
        className={`w-full h-full overflow-y-auto 
          scrollbar-none bg-primary-moSlightGrey`}
      >
        {eventsLoading ? (
          <Loader />
        ) : (
          <>
            {isMobileView && (
              <AlldayMobileView
                key={selectedDate}
                events={convertedData}
                handleClickEventsCard={handleClickEventsCard}
                selectedDate={selectedDate}
              />
            )}
            <EventsCalendarView
              view={view}
              events={convertedData}
              handleClickEventsCard={handleClickEventsCard}
              selectedDate={selectedDate}
            />
          </>
        )}
      </div>
      {detailsLoading && <Loader />}
      {eventpopData && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-50 
        backdrop-blur-sm flex items-center justify-center"
        >
          <div
            className="relative bg-white rounded-lg 
          shadow-lg overflow-hidden"
          >
            <CalendarPopup
              data={eventpopData}
              isChildEvent={isChildEvent}
              onClose={handleCloseDetailView}
              handleRefresh={handleRefresh}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
