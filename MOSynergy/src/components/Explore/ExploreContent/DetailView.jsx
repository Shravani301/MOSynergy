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
import { toast } from "react-toastify";
import { isValidUrl } from "../../../utils/StringConvertor";
import { getInitials } from "../../../utils/StringConvertor";
import { validateMessage } from "../../../utils/ChatValidate";
import { askToJoinMeeting } from "../../../redux/slices/MeetingSlice";
import CustomInputField from "../../custom/CustomInput/CustomInputField";
import ExploreChat from "./ExploreChat";
import WithdrawPopup from "./WithdrawPopup";
import EventDescription from "../../custom/EventDescription/EventDescription";

const DetailView = ({
  data,
  onClose,
  buttonProps,
  userEmail,
  handleRefresh,
  isDisabled,
  focusInput,
}) => {
  const popupRef = useRef(null);
  const dispatch = useDispatch();
  const inputRef = useRef(null);

  const [message, setMessage] = useState("");
  const [isRequestSent, setRequestSent] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [isWithdrawPopupOpen, setIsWithdrawPopupOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const companies = useSelector((state) => state.companies.data);

  const formattedDate = formatEventDateone(
    data?.eventDetails?.startDate,
    data?.eventDetails?.endDate,
    data?.eventDetails?.ifAllDay,
    true
  );

  const handleAskToJoinClick = () => {
    if (isButtonDisabled) return;
    if (buttonProps.label === "Join Now") {
      window.open(data?.eventDetails?.meetingLink, "_blank");
      return;
    }
    let action;
    if (buttonProps.label === "Withdraw Request") {
      setIsWithdrawPopupOpen(true);
      return;
    }

    if (buttonProps.label === "Re-initiate") {
      action = 6;
    } else if (buttonProps.label === "Ask to Join") {
      action = 3;
    }

    if (action && message.trim() && !error) {
      setIsLoading(true);
      const requestBody = {
        eventId: data?.eventDetails?.id,
        requesterEmail: userEmail,
        requesterMessage: message,
        action,
      };

      dispatch(askToJoinMeeting(requestBody))
        .unwrap()
        .then(() => {
          setRequestSent(true);
          handleRefresh();
          onClose();
          toast.success("Request sent successfully!");
        })
        .catch((err) => {
          toast.error(err || "Failed to send the request!");
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else if (!message.trim()) {
      setError("Please provide a reason for your request.");
    }
  };
  const eventEndDateTime = new Date(data?.eventDetails?.endDate);
  const currentDateTime = new Date();
  const isPastEvent = eventEndDateTime < currentDateTime;

  const isButtonDisabled =
    (buttonProps.label === "Ask to Join" && isPastEvent) ||
    (buttonProps.label === "Re-initiate" && buttonProps.retryCount > 2) ||
    (buttonProps.label === "Withdraw Request" && isPastEvent) ||
    ((buttonProps.label === "Ask to Join" ||
      buttonProps.label === "Re-initiate") &&
      message.trim().length < 1);

  const matchedCompany = companies?.find(
    (company) => company.id === data.clientDetails[0]?.companyId
  );

  const handleChange = (value) => {
    setMessage(value);
    const validationError = validateMessage(value);
    setError(validationError);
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

  const getEventTypeLabel = (eventType) => {
    const labels = {
      1: "External",
      2: "Internal",
      3: "Personal",
    };
    return labels[eventType] || "";
  };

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

  useEffect(() => {
    dispatch(fetchCompanies());
    document.body.style.overflow = "hidden";

    if (inputRef.current && focusInput) {
      inputRef.current.focus();
      if(isMobileView){
        const event = new Event("touchstart", { bubbles: true });
        inputRef.current.dispatchEvent(event);
      }
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = "";  
      window.removeEventListener("resize", handleResize);
    };
  }, [dispatch, focusInput, isMobileView]);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div
      className={`p-2 bg-white ${
        isMobileView
          ? "fixed inset-x-0 top-[9.18rem] bottom-0 z-50 flex flex-col justify-start rounded-t-2xl"
          : "w-[50.375rem] h-[38rem] mx-auto my-2 flex flex-col"
      }`}
      style={{
        maxWidth: "100%",
        maxHeight: "90vh",
        boxSizing: "border-box",
        padding: isMobileView
          ? "0.3125rem 0.2rem 1.6875rem 0.625rem"
          : undefined,
      }}
    >
      <div
        className="p-4 bg-white rounded-lg flex-1 overflow-y-auto"
        style={{
          maxHeight: "100%",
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

                {data?.eventDetails?.eventType &&
                  getEventTypeLabel(data?.eventDetails?.eventType) !== "" && (
                    <Label
                      textColor="text-primary-moSpurple"
                      backgroundColor="bg-primary-moExternalPurple"
                      text={getEventTypeLabel(data?.eventDetails?.eventType)}
                      borderRadius="rounded-md"
                    />
                  )}
              </div>
              <div className="flex space-x-2">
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

            <div className="flex items-start space-x-2 flex-wrap min-w-0">
              <img
                src={companyImage}
                alt="Company Logo"
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-black break-words whitespace-normal w-full overflow-hidden">
                  {matchedCompany ? matchedCompany.name : ""}
                </h2>
              </div>
            </div>
          </div>
        )}

        {!isMobileView && (
          <div className="flex justify-between items-start gap-2 mb-4">
            <div className="flex items-start space-x-2 flex-wrap min-w-0">
              <img
                src={companyImage}
                alt="Company Logo"
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-black break-words whitespace-normal w-full overflow-hidden">
                  {matchedCompany ? matchedCompany.name : ""}
                </h2>
              </div>
            </div>
            <div className="flex space-x-4">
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
                textColor="text-purple-600"
                backgroundColor="bg-purple-100"
                text={getEventTypeLabel(data?.eventDetails?.eventType)}
                borderRadius="rounded-md"
              />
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

        <div className="mb-2">
          <p className="text-lg font-semibold text-black break-words">
            {data?.eventDetails?.title}
          </p>
        </div>
        <EventDescription descriptionWithLinks={descriptionWithLinks}/>
        <div
          className="mt-4 flex items-center gap-2 max-w-[100%] 
        overflow-x-auto whitespace-nowrap scrollbar-none"
        >
          {" "}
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
            <div className="flex items-start space-x-3 py-2 border-t">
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

            <div className="flex items-start space-x-3 py-3 border-t">
              <LuVideo />
              <div className="flex-1">
                <p className="text-xs font-lato font-base text-primary-moSgrey">
                  {isValidUrl(data?.eventDetails?.meetingLink)
                    ? "Online"
                    : "No meeting link available"}
                </p>

                {isValidUrl(data?.eventDetails?.meetingLink) &&
                buttonProps.label === "Join Now" ? (
                  <a
                    href={data?.eventDetails?.meetingLink}
                    className="text-primary-moSblue hover:underline break-all text-sm truncate"
                    style={{
                      display: "inline-block",
                      maxWidth: "200px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data?.eventDetails?.meetingLink}
                  </a>
                ) : (
                  isValidUrl(data?.eventDetails?.meetingLink) && (
                    <p className="text-sm text-primary-moSblue">
                      Request Access to organiser
                    </p>
                  )
                )}
              </div>

              {isValidUrl(data?.eventDetails?.meetingLink) ? (
                buttonProps.label === "Join Now" ? (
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
                      }
                    }}
                  />
                ) : (
                  <div className="flex items-center">
                    <button
                      className="flex items-center justify-center bg-gray-200 text-sm text-gray-400 px-3 py-1 rounded-md shadow cursor-not-allowed"
                      disabled
                    >
                      <span className="mr-2">
                        <ICONS.PRIVATEICON />
                      </span>
                      Private
                    </button>
                  </div>
                )
              ) : null}
            </div>

            <div className="flex items-start space-x-3 py-3 border-t">
              <GrLocation />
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
            {buttonProps.label === "Join Now" &&
              data.attachmentLinks &&
              data.attachmentLinks.length > 0 && (
                <Attachments attachmentsData={data} />
              )}

            {!isMobileView &&
              data.eventRetryTrail &&
              data.eventRetryTrail.length > 0 && <ExploreChat data={data} />}

            {buttonProps.label !== "Join Now" &&
              buttonProps.label !== "Withdraw Request" &&
              !isDisabled &&
              !(
                (buttonProps.label === "Re-initiate" &&
                  buttonProps.retryCount >= 2) ||
                (buttonProps.label === "Ask to Join" && isPastEvent) ||
                (buttonProps.label === "Re-initiate" && isPastEvent) ||
                (buttonProps.label === "Ask to Join" &&
                  buttonProps.retryCount > 2)
              ) && (
                <>
                  <div>
                    <span className="text-sm font-bold">
                      Mention reason before you{" "}
                      {buttonProps.label.toLowerCase()}
                    </span>
                    <span className="text-primary-moDarkRed">*</span>
                  </div>
                  <div>
                    <CustomInputField
                      ref={inputRef}
                      placeholder="Type your request message here..."
                      borderColor="border-gray-400"
                      textColor="text-black"
                      width={"100%"}
                      height="90px"
                      backgroundColor="bg-primary-moSlightGrey mb-2 mt-2"
                      borderStyle="border border-primary-mogrey"
                      onChange={handleChange}
                      disabled={isRequestSent || isDisabled}
                      additionalClasses="placeholder:text-black placeholder:text-xs text-sm"
                    />
                  </div>
                  {error && (
                    <p className="text-xs text-red-500 mt- mb-2">{error}</p>
                  )}
                </>
              )}

            <CustomButton
              label={isLoading ? "Processing..." : buttonProps.label}
              btnHeight="h-[45px]"
              fontWeight="font-medium"
              textSize="text-[0.9rem]"
              bgClr={
                isButtonDisabled || isLoading || isDisabled
                  ? "bg-primary-mogrey"
                  : buttonProps.backgroundColor
              }
              txtClr={
                isButtonDisabled || isLoading || isDisabled
                  ? "text-primary-moSdarkGrey"
                  : buttonProps.textColor
              }
              btnWidth="w-full"
              additionalClasses={
                isButtonDisabled || isLoading || isDisabled
                  ? "cursor-not-allowed"
                  : ""
              }
              handleClick={() => {
                if (!isButtonDisabled && !isLoading && !isDisabled) {
                  if (buttonProps.label === "Join Now") {
                    window.open(data?.eventDetails?.meetingLink, "_blank");
                  } else if (buttonProps.label === "Withdraw Request") {
                    setIsWithdrawPopupOpen(true);
                  } else if (message.trim().length >= 1 && !error) {
                    handleAskToJoinClick();
                  } else {
                    setError("Please provide a valid reason.");
                  }
                }
              }}
              disabled={isButtonDisabled || isLoading || isDisabled}
            />
          </div>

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
          <div className="my-4">
            <h3 className="text-base font-semibold text-black font-lato mb-2">
              All Attendees
            </h3>
            <hr className="my-2 border-primary-mogrey" />
            <AttendeesList data={data} userEmail={userEmail} />
          </div>
        )}
        {isMobileView &&
          data.eventRetryTrail &&
          data.eventRetryTrail.length > 0 && (
            <div className="my-4">
              <ExploreChat data={data} />
            </div>
          )}
        {isWithdrawPopupOpen && (
          <WithdrawPopup
            isOpen={isWithdrawPopupOpen}
            onClose={() => setIsWithdrawPopupOpen(false)}
            eventId={data?.eventDetails?.id}
            userEmail={userEmail}
            handleRefresh={handleRefresh}
            afterWithdraw={onClose}
          />
        )}
      </div>
    </div>
  );
};

export default DetailView;
