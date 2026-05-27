import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchEventById } from "../../../redux/slices/EventsSlice";
import { fetchCompanies } from "../../../redux/slices/CompanySlice";
import ExploreCard from "./ExploreCard";
import DetailView from "./DetailView";
import { toast } from "react-toastify";
import Loader from "../../custom/Loader/Loader";
import { isValidUrl } from "../../../utils/StringConvertor";
import NotFound from "../../custom/NotFound/NotFound";
import { formatEventDate } from "../../../utils/DateAndTime";

const ExploreContent = ({ handleRefresh }) => {
  const dispatch = useDispatch();
  const filteredEvents = useSelector((state) => state.filters.filteredEvents);
  const { isLoading } = useSelector((state) => state.filters);
  const eventDetails = useSelector(
    (state) => state.events.eventDetails.data || []
  );
  const isLoadingEventDetails = useSelector(
    (state) => state.events.eventDetails.loading
  );
  const companies = useSelector((state) => state.companies.data || []);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [focusInputBox, setFocusInputBox] = useState(false);
  const [buttonProps, setButtonProps] = useState({
    label: "",
    backgroundColor: "",
    textColor: "",
  });
  const { userEmail } = useSelector((state) => state.user);

  const handlePopupOpen = async (
    eventId,
    action,
    bgColor,
    txtColor,
    retryCount,
    isDisabled,
    focusInput
  ) => {
    setFocusInputBox(focusInput)
    try {
      await dispatch(fetchEventById(eventId)).unwrap();
      setButtonProps({
        label: action,
        backgroundColor: bgColor,
        textColor: txtColor,
        retryCount,
        isDisabled,
      });
      setIsPopupOpen(true);
    } catch (error) {
      toast.error("Failed to load event details.");
    }
  };

  const handleClosePopup = () => {
    handleRefresh();
    setIsPopupOpen(false);
    setButtonProps({
      label: "",
      backgroundColor: "",
      textColor: "",
      retryCount: "",
    });
  };

  const formatEventData = (event) => {
    const formattedEvent = formatEventDate(
      event.startDate,
      event.endDate,
      event.ifAllDay
    );

    const companyId = event.companyId;
    const companyName =
      companies.find((company) => company.id === companyId)?.name || "";

    let action = "";
    let backgroundColor = "";
    let textColor = "";
    let isDisabled = false;
    const retryCount = event.retryCount || 0;

    const eventEndDateTime = new Date(event.endDate);
    const currentDateTime = new Date();

    if (eventEndDateTime < currentDateTime) {
      isDisabled = true;
      backgroundColor = "bg-primary-mogrey";
      textColor = "text-primary-moSdarkGrey";
    }
    if (event.status === 2 && retryCount >= 2) {
      isDisabled = true;
    }
    switch (event.status) {
      case 1:
        if (isValidUrl(event.meetingLink)) {
          action = "Join Now";
          backgroundColor = "bg-primary-moSblue";
          textColor = "text-white";
        } else {
          action = "Detail";
          backgroundColor = "bg-primary-moSDarkGrey";
          textColor = "text-black";
        }
        break;
      case 2:
        action = "Re-initiate";
        backgroundColor = "bg-primary-moSDarkGreen";
        textColor = "text-white";
        if (retryCount >= 2) {
          isDisabled = true;
          backgroundColor = "bg-primary-mogrey";
          textColor = "text-primary-moSdarkGrey";
        }
        break;
      case 3:
        action = "Withdraw Request";
        backgroundColor = "bg-primary-moSred";
        textColor = "text-white";
        break;
      default:
        action = "Ask to Join";
        backgroundColor = "bg-primary-moSDarkGreen";
        textColor = "text-white";
    }

    return {
      heading: event.title,
      clientName: event.clientNames?.[0] || "",
      clientDesignation: event.clientDesignations?.[0] || "",
      date: formattedEvent.date || formattedEvent,
      time: formattedEvent.time || "",
      organizerDetails: {
        name: event.organiser?.name,
        role: event.organiser?.designation,
        email: event.organiser?.email,
      },
      companyName,
      action,
      backgroundColor,
      textColor,
      isDisabled,
      statusId: event.status,
      id: event.id,
      userEmail,
      retryCount,
      handleRefresh,
      ifAllDay: event.ifAllDay,
    };
  };

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  return (
    <div className="p-4 bg-primary-moSlightGrey min-h-screen">
      <h2 className="text-lg font-semibold mb-4">Explore external events</h2>
      <p className="text-sm text-black-600 mb-6">
        You can now Connect, Collaborate & Create Synergies with the ongoing
        events and unlock potential opportunities.
      </p>
      <hr className="mb-4" />
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      ) : filteredEvents.length > 0 ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 
        xl:grid-cols-4 gap-6 mb-16"
        >
          {filteredEvents.map((event, index) => {
            if (event.eventType === 1) {
              const formattedEventData = formatEventData(event);

              return (
                <ExploreCard
                  key={index}
                  {...formattedEventData}
                  handlePopupOpen={(focusInput) => {
                    handlePopupOpen(
                      event.id,
                      formattedEventData.action,
                      formattedEventData.backgroundColor,
                      formattedEventData.textColor,
                      formattedEventData.retryCount,
                      formattedEventData.isDisabled,
                      focusInput
                    );
                  }}
                />
              );
            }
            return null;
          })}
        </div>
      ) : (
        <NotFound label="No Explore Events Found" />
      )}

      {isPopupOpen &&
        (isLoadingEventDetails ? (
          <div className="flex justify-center items-center h-64">
            <Loader />
          </div>
        ) : (
          <div
            className="fixed inset-0 z-50 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center"
            onClick={handleClosePopup}
          >
            <div
              className="relative bg-white rounded-lg shadow-lg overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <DetailView
                data={eventDetails}
                userEmail={userEmail}
                buttonProps={buttonProps}
                onClose={handleClosePopup}
                handleRefresh={handleRefresh}
                focusInput={focusInputBox}
              />
            </div>
          </div>
        ))}
    </div>
  );
};

export default ExploreContent;
