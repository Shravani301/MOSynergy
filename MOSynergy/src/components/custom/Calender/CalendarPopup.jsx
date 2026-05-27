import React, { useState, useEffect, useRef } from "react";
import { FaRegClock } from "react-icons/fa";
import { LuVideo } from "react-icons/lu";
import { GrLocation } from "react-icons/gr";
import UserTags from "../../../components/custom/UserTags/UserTags";
import Label from "../../custom/CustomLabel/Label";
import companyImage from "../../../assets/company.png";
import CustomButton from "../../custom/CustomButton";
import Attachments from "./Attachments";
import AttendeesList from "./AttendeesList";
import { formatEventDateone } from "../../../utils/DateAndTime";
import { fetchCompanies } from "../../../redux/slices/CompanySlice";
import { useDispatch, useSelector } from "react-redux";
import { ICONS } from "../../../constants/icons";
import CustomInputField from "../../custom/CustomInput/CustomInputField";
import { toast } from "react-toastify";
import { SlPencil } from "react-icons/sl";
import { useNavigate } from "react-router-dom";
import { getInitials } from "../../../utils/StringConvertor";
import { MdOutlineCancel } from "react-icons/md";
import { isValidUrl } from "../../../utils/StringConvertor";
import { cancelEvent, markDirty } from "../../../redux/slices/EventsSlice";
import RsvpDropDown from "../CustomDropdown/RsvpDropDown";
import ConfirmPopup from "../CustomPopup/ConfirmPopup";
import { getEventTypeLabel } from "../../../utils/Colors";
import EventDescription from "../EventDescription/EventDescription";
 
const CalendarPopup = ({ data, onClose, handleRefresh, isChildEvent }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [isChatVisible, setChatVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [isRequestSent] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [showCancelModify, setShowCancelModify] = useState(false);
  const [isUserAttendee, setIsUserAttendee] = useState(false);
  const [isRsvpPending, setIsRsvpPending] = useState(false);

  const [isCancelPopupOpen, setCancelPopupOpen] = useState(false);
  const companies = useSelector((state) => state.companies.data);
  const { userEmail } = useSelector((state) => state.user);
  const eventID = data?.eventDetails?.id;
  const currentUser = data?.attendees?.find(
    (attendee) => attendee.emailId === userEmail
  );

  const startDate = data?.eventDetails?.startDate;
  const endDate = data?.eventDetails?.endDate;
  const isAllDay = data?.eventDetails?.ifAllDay;
  const popupRef = useRef(null);
  
  const formattedDate =
    startDate && endDate
      ? formatEventDateone(startDate, endDate, isAllDay, true)
      : "Date information not available";

  const handleJoinClick = (link) => {
    window.open(link);
  };

  const matchedCompany =
    data &&
    data?.clientDetails &&
    companies?.find(
      (company) => company.id === data?.clientDetails[0]?.companyId
    );
  const handleChange = (value) => {
    setMessage(value);
    setChatVisible(true);
  };
  const getPriorityLabel = (priority) => {
    const priorityDetails = {
      1: {
        label: "High Priority",
        textColor: "text-primary-moSred",
        backgroundColor: "bg-primary-moSlightRed",
      },
      2: {
        label: "Moderate Priority",
        textColor: "text-primary-moSorange",
        backgroundColor: "bg-primary-moSlightOrange",
      },
      3: {
        label: "Low Priority",
        textColor: "text-primary-moSgreen",
        backgroundColor: "bg-primary-moSlightGreen",
      },
    };

    return (
      priorityDetails[priority] || {
        label: "",
        textColor: "",
        backgroundColor: "",
      }
    );
  };

  const eventTypedetails = getEventTypeLabel(data?.eventDetails?.eventType);

  const handleUpdateEvent = () => {
    navigate(`/createEvent?mode=update&eventId=${data?.eventDetails?.id}`);
  };

  const handleCancelEvent = (async) => {
    setCancelPopupOpen(true);
  };

  const confirmCancelEvent = async () => {
    try {
      const response = await dispatch(
        cancelEvent({
          id: data?.eventDetails?.id,
          eventType: data?.eventDetails?.eventType,
        })
      ).unwrap();

      if (response) {
        handleRefresh();
        onClose();
        dispatch(markDirty());
        toast.error("Event cancelled successfully!");
      }
    } catch (error) {
      toast.error("Event cancellation failed!");
    } finally {
      setCancelPopupOpen(false);
    }
  };

  const isOrganizer = userEmail === data?.eventDetails?.organiserEmail;

  const filteredAttendees = data?.attendees?.filter(
    (attendee) => attendee.emailId !== data?.eventDetails?.organiserEmail
  );

  const setLinkTargetBlank = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("a").forEach((link) => {
      link.setAttribute("target", "_blank");
    });
    return doc.body.innerHTML;
  };

  const descriptionWithLinks = setLinkTargetBlank(
    data?.eventDetails?.description
  );

  const handleRsvpClose = () => {
    setIsRsvpPending(false);
    onClose();
  };

  useEffect(() => {
    const attendee = data?.attendees?.find(
      (attendee) => attendee.emailId === userEmail
    );

    setIsUserAttendee(!!attendee && !isOrganizer);
    setIsRsvpPending(attendee?.status !== "2");
  }, [data, userEmail, isOrganizer]);

  useEffect(() => {
    const eventEndDateTime = new Date(data?.eventDetails?.endDate);
    const currentDateTime = new Date();

    if (isOrganizer && eventEndDateTime > currentDateTime) {
      setShowCancelModify(true);
    } else {
      setShowCancelModify(false);
    }
  }, [data, userEmail, isOrganizer]);

  useEffect(() => {
    dispatch(fetchCompanies());
    const handleResize = () => {
      const isMobile = window.outerWidth <= 768;
      setIsMobileView(isMobile);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    setIsMobileView(mediaQuery.matches);

    const handleResize = () => {
      setIsMobileView(mediaQuery.matches);
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <div
      className={`p-2 bg-white ${
        isMobileView
          ? "fixed inset-x-0 top-[9.18rem] bottom-0 z-50 flex flex-col justify-start rounded-t-2xl"
          : `w-[50.375rem] ${data?.eventDetails.eventType !== 1 ? "h-[32rem]" : "h-[38rem]"} mx-auto my-2`
      }`}
      style={{
        maxWidth: "100%",
        maxHeight: "90vh",
        boxSizing: "border-box",
        padding: isMobileView
          ? "0.3125rem 0.2rem 1.6875rem 0.625rem"
          : undefined,
      }}
      ref={popupRef}
    >
      <div
        className="p-4 bg-white rounded-lg flex-1 overflow-y-auto"
        style={{
          height: "100%",
          overflowX: "hidden",
        }}
      >
        {isMobileView && (
          <div className="flex flex-col space-y-2 mb-4 mt-1">
            <div className="flex justify-between items-center">
              <div className="flex space-x-4">
                {typeof data?.eventDetails?.priority === "number" &&
                  data?.eventDetails?.priority > 0 && (
                    <Label
                      textColor={
                        getPriorityLabel(data?.eventDetails?.priority)
                          ?.textColor
                      }
                      backgroundColor={
                        getPriorityLabel(data?.eventDetails?.priority)
                          ?.backgroundColor
                      }
                      text={
                        getPriorityLabel(data?.eventDetails?.priority)?.label
                      }
                      borderRadius="rounded-md"
                      showCircle={true}
                    />
                  )}
                <Label
                  textColor={eventTypedetails.textColor}
                  backgroundColor={eventTypedetails.bgColor}
                  text={eventTypedetails.text}
                  borderRadius="rounded-md"
                />
              </div>
              <div className="flex space-x-2">
                {/* <button
                  className="w-6 h-6 flex items-center justify-center
                 text-black border border-primary-mogrey rounded-full"
                >
                  <ICONS.SHAREICON className="w-6 h-6" />
                </button> */}
                <button
                  className="w-6 h-6 flex items-center justify-center
                  text-black border border-primary-mogrey rounded-full"
                  onClick={onClose}
                >
                  <ICONS.CLOSE className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex items-start space-x-2 flex-wrap min-w-0">
              {data?.eventDetails?.eventType === 1 ? (
                <img
                  src={companyImage}
                  alt="Company Logo"
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
              ) : null}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-black break-words whitespace-normal w-full overflow-hidden">
                  {matchedCompany ? matchedCompany.name : ""}
                </h2>
              </div>
            </div>
          </div>
        )}

        {!isMobileView && (
          <div
            className={`flex justify-between items-start mb-4`}
          >
            <div className="flex items-center space-x-2 w-[40vw] flex-wrap overflow-hidden ">
              {data?.eventDetails?.eventType === 1 ? (
                <img
                  src={companyImage}
                  alt="Company Logo"
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
              ) : null}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-black break-words whitespace-normal w-full overflow-hidden">
                  {matchedCompany ? matchedCompany.name : ""}
                </h2>
              </div>
            </div>

            <div className="flex space-x-4 justify-center items-center">
              <Label
                textColor={
                  getPriorityLabel(data?.eventDetails?.priority)?.textColor
                }
                backgroundColor={
                  getPriorityLabel(data?.eventDetails?.priority)
                    ?.backgroundColor
                }
                text={getPriorityLabel(data?.eventDetails?.priority)?.label}
                borderRadius="rounded-md"
                showCircle="true"
              />
              <Label
                textColor={eventTypedetails.textColor}
                backgroundColor={eventTypedetails.bgColor}
                text={eventTypedetails.text}
                borderRadius="rounded-md"
              />
              {showCancelModify &&
                !data?.eventDetails?.isDeleted &&
                (!data?.frequency ||
                  data?.frequency === null ||
                  data?.frequency === "") && (
                  <>
                    <CustomButton
                      bgClr="bg-white"
                      borderColor="border-primary-mogrey"
                      txtClr="text-black"
                      icon={SlPencil}
                      label="Modify"
                      handleClick={handleUpdateEvent}
                      btnPadding="px-3"
                      btnHeight="h-7"
                      btnWidth="w-auto"
                      iconWidth="w-3.5"
                      iconHeight="h-3.5"
                      textSize="text-sm"
                    />
                    <CustomButton
                      bgClr="bg-white"
                      borderColor="border-primary-mogrey"
                      txtClr="text-black"
                      icon={MdOutlineCancel}
                      label="Cancel"
                      btnPadding="px-3"
                      btnHeight="h-7"
                      btnWidth="w-auto"
                      iconWidth="w-3.5"
                      iconHeight="h-3.5"
                      textSize="text-sm"
                      handleClick={handleCancelEvent}
                    />
                  </>
                )}
              {isUserAttendee &&
                !data?.eventDetails?.isDeleted &&
                !showCancelModify &&
                isRsvpPending &&
                !isChildEvent &&
                (!data?.frequency ||
                  data?.frequency === null ||
                  data?.frequency === "") && (
                  <RsvpDropDown
                    eventID={eventID}
                    attendeeStatus={currentUser?.status}
                    onClose={handleRsvpClose}
                    handleRefresh={handleRefresh}
                  />
                )}
              {/* <button className="w-6 h-6 flex items-center justify-center text-black border border-primary-mogrey rounded-full">
                <ICONS.SHAREICON className="w-6 h-6" />
              </button> */}
              <button
                className="w-6 h-6 flex items-center justify-center text-black border border-primary-mogrey rounded-full"
                onClick={onClose}
              >
                <ICONS.CLOSE className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        <div className={`${descriptionWithLinks === "" ? "mb-6" : "mb-2"}`}>
          <p
            className={`text-lg font-semibold text-black break-words ${data?.eventDetails.eventType !== 1 ? "w-[55%]" : ""}`}
          >
            {data?.eventDetails?.title}
          </p>
          {descriptionWithLinks!==''?
            (<EventDescription descriptionWithLinks={descriptionWithLinks}/>):''
          }
        </div>
        <div
          className="mt-4 flex items-center gap-2 max-w-[100%]
        overflow-x-auto whitespace-nowrap scrollbar-none"
        >
          {data?.clientDetails?.map((client, index) => (
            <UserTags
              key={client?.id || index}
              icon={client?.clientName ? getInitials(client.clientName) : "U"}
              name={client?.clientName}
              position={client?.clientDesignation}
              isBorder={true}
              tagWidth="w-auto"
              borderRadius="rounded-lg"
              borderColor="border-primary-mogrey"
            />
          ))}
        </div>
        <hr className="my-2 border-primary-mogrey" />
        <div className="w-full flex flex-col lg:flex-row lg:space-x-4">
          <div className="lg:w-[60%] flex flex-col">
            <h3 className="text-base font-semibold text-black font-lato mb-2">
              Time & Location
            </h3>
            <div className="flex items-center space-x-3 py-2 border-t">
              <FaRegClock />
              <div>
                <p className="text-xs font-lato font-base text-primary-moSgrey">
                  {data?.eventDetails?.ifAllDay ? "All Day Event" : "One Time"}
                </p>
                <p className="text-black text-sm font-medium font-lato">
                  {formattedDate}
                </p>
              </div>
            </div>
            {data?.eventDetails?.isDeleted === false ? (
              <div className="flex items-center space-x-3 py-3 border-t">
                <LuVideo className="mt-2" />
                <div className="flex-1">
                  <p className="text-xs font-lato font-base text-primary-moSgrey">
                    {isValidUrl(data?.eventDetails?.meetingLink)
                      ? "Online"
                      : "No meeting link available"}
                  </p>
                  {isValidUrl(data?.eventDetails?.meetingLink) && (
                    <span
                      className="text-primary-moSblue hover:underline break-all text-sm truncate cursor-pointer"
                      title={data?.eventDetails?.meetingLink}
                      style={{
                        display: "inline-block",
                        maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {data?.eventDetails?.meetingLink}
                    </span>
                  )}
                </div>
                {isValidUrl(data?.eventDetails?.meetingLink) && (
                  <CustomButton
                    borderColor="border-primary-mogrey"
                    bgClr="bg-white"
                    txtClr="text-black"
                    btnWidth="w-24"
                    textSize="text-sm font-semibold"
                    label="Copy Link"
                    handleClick={() => {
                      const meetingLink = data?.eventDetails?.meetingLink;

                      if (meetingLink) {
                        navigator.clipboard
                          .writeText(meetingLink)
                          .then(() => {
                            toast.success("Link copied to clipboard!");
                          })
                          .catch((err) => {
                            toast.error("Failed to copy the link!");
                          });
                      } else {
                        toast.warning("No link is available to copy!");
                      }
                    }}
                  />
                )}
              </div>
            ) : null}

            <div className="flex items-center space-x-3 py-3 border-t">
              <GrLocation className="mt-2" />
              <div className="flex-1">
                <p className="text-xs font-lato font-base text-primary-moSgrey">
                  Location
                </p>
                <p
                  className="text-black font-lato text-sm font-medium overflow-hidden line-clamp-2"
                  style={{
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 10,
                    overflow: "hidden",
                    wordBreak: "break-word",
                  }}
                >
                  {data?.eventDetails?.location || "No location available"}
                </p>
              </div>
            </div>
            {!isMobileView &&
              data?.eventDetails?.attachmentLinks &&
              data?.eventDetails?.attachmentLinks.length > 0 && (
                <Attachments attachmentsData={data} />
              )}

            {isChatVisible && (
              <CustomInputField
                value={message}
                width="480px"
                height="100px"
                backgroundColor="bg-primary-moSlightGrey"
                borderStyle="border border-primary-mogrey"
                onChange={handleChange}
                disabled={isRequestSent}
              />
            )}
            {isMobileView &&
              isUserAttendee &&
              !data?.eventDetails?.isDeleted &&
              !showCancelModify &&
              isRsvpPending &&
              !isChildEvent &&
              (!data?.frequency ||
                data?.frequency === null ||
                data?.frequency === "") && (
                <RsvpDropDown
                  eventID={eventID}
                  attendeeStatus={currentUser?.status}
                  onClose={handleRsvpClose}
                  handleRefresh={handleRefresh}
                />
              )}

            {isMobileView &&
              showCancelModify &&
              !data?.eventDetails?.isDeleted &&
              (!data?.frequency ||
                data?.frequency === null ||
                data?.frequency === "") && (
                <div className="flex items-center space-x-2 mb-3 w-full">
                  <CustomButton
                    bgClr="bg-white"
                    borderColor="border-primary-mogrey"
                    txtClr="text-black"
                    icon={SlPencil}
                    label="Modify"
                    handleClick={handleUpdateEvent}
                    btnPadding="px-3"
                    btnHeight="h-9"
                    btnWidth="w-full min-w-[10rem]"
                    iconWidth="w-4"
                    iconHeight="h-4"
                    textSize="text-sm"
                  />
                  <CustomButton
                    bgClr="bg-white"
                    borderColor="border-primary-mogrey"
                    txtClr="text-black"
                    icon={MdOutlineCancel}
                    label="Cancel"
                    btnPadding="px-3"
                    btnHeight="h-9"
                    btnWidth="w-full min-w-[10rem]"
                    iconWidth="w-5"
                    iconHeight="h-5"
                    textSize="text-sm"
                    handleClick={handleCancelEvent}
                  />
                </div>
              )}

            {isValidUrl(data?.eventDetails?.meetingLink) &&
              !data?.eventDetails?.isDeleted && (
                <CustomButton
                  label={"Join Now"}
                  txtClr="text-white"
                  bgClr="bg-primary-moSblue"
                  borderColor="bg-primary-500"
                  btnWidth="w-full"
                  handleClick={() => {
                    handleJoinClick(data?.eventDetails?.meetingLink);
                  }}
                />
              )}
          </div>
          {isMobileView &&
            data?.eventDetails?.attachmentLinks &&
            data?.eventDetails?.attachmentLinks.length > 0 && (
              <Attachments attachmentsData={data} />
            )}
          {!isMobileView && (
            <>
              <div className="hidden lg:block w-[1px] bg-primary-mogrey"></div>
              <div className="lg:w-[40%] flex flex-col">
                {" "}
                <h3 className="text-base font-semibold text-black font-lato ">
                  All Attendees
                </h3>
                <hr className="my-2 border-primary-mogrey" />
                <AttendeesList data={data} userEmail={userEmail} />
              </div>
            </>
          )}
        </div>
        {isMobileView && (
          <div className="mt-4 mb-20">
            <h3 className="text-base font-semibold text-black font-lato mb-2">
              All Attendees
            </h3>
            <hr className="my-2 border-primary-mogrey" />
            <AttendeesList
              data={{ ...data, attendees: filteredAttendees }}
              userEmail={userEmail}
            />
          </div>
        )}
        {isCancelPopupOpen && (
          <ConfirmPopup
            message="Are you sure you want to cancel this event?"
             title = "Cancel Event"
            isOpen={isCancelPopupOpen}
            onClose={() => setCancelPopupOpen(false)}
            icon={ICONS.CROSSWITHCIRCLE}
            onConfirm={confirmCancelEvent}
          />
        )}
      </div>
    </div>
  );
};

export default CalendarPopup;
