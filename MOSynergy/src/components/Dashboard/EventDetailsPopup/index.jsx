import React, { useState, useEffect } from "react";
import { RxCross2 } from "react-icons/rx";
import { SlPencil } from "react-icons/sl";
import { MdOutlineCancel } from "react-icons/md";
import ChatComponent from "./ChatComponent";
import { useDispatch, useSelector } from "react-redux";
import { fetchCompanies } from "../../../redux/slices/CompanySlice";
import { FaRegClock } from "react-icons/fa";
import { LuVideo } from "react-icons/lu";
import { GrLocation } from "react-icons/gr";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { toast } from "react-toastify";
import UserTags from "../../../components/custom/UserTags/UserTags";
import Label from "../../custom/CustomLabel/Label";
import companyImage from "../../../assets/company.png";
import { cancelEvent, markDirty } from "../../../redux/slices/EventsSlice";
import CustomButton from "../../custom/CustomButton";
import { getInitials } from "../../../utils/StringConvertor";
import Attachments from "./Attachments";
import { useNavigate } from "react-router-dom";
import EventDescription from "../../custom/EventDescription/EventDescription";

const EventDetailsPopup = ({
  selectedRowData,
  onClose,
  isEmployeeData,
  refreshData,
}) => {
  const [isMobileView, setIsMobileView] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  const handleUpdateEvent = () => {
    navigate(
      `/createEvent?mode=update&eventId=${selectedRowData?.retry?.eventId}`
    );
  };

  const dispatch = useDispatch();
  const companies = useSelector((state) => state.companies.data);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isValidUrl = (url) => {
    try {
      const newUrl = new URL(url);
      return newUrl.protocol === "http:" || newUrl.protocol === "https:";
    } catch (e) {
      return false;
    }
  };

  const setLinkTargetBlank = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("a").forEach((link) => {
      link.setAttribute("target", "_blank");
    });
    return doc.body.innerHTML;
  };

  const descriptionWithLinks = setLinkTargetBlank(
    selectedRowData?.eventDetails?.description
  );

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      await dispatch(fetchCompanies());
    };
    fetchData();
  }, [dispatch]);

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

  const handleCancelEvent = async () => {
    try {
      const response = await dispatch(
        cancelEvent({
          id: selectedRowData?.retry?.eventId,
          eventType: 1,
        })
      ).unwrap();
      const statusCode = response?.statusCode || response?.meta?.requestStatus;
      const message = response?.message || "Event cancelled successfully";

      if (statusCode === 200 || statusCode === "fulfilled") {
        refreshData();
        onClose();
        dispatch(markDirty());
        toast.success(message);
      } else {
        toast.error(
          `Event cancellation failed: ${response?.error || "Please try again."}`
        );
      }
    } catch (error) {
      console.error("Error during event cancellation:", error);
      toast.error("Event cancellation failed. Please check your connection.");
    }
  };

  const getCompanyNameById = (companyId) => {
    const company = companies.find((c) => c.id === companyId);
    return company ? company.name : "N/A";
  };

  const truncateString = (str, maxLength) => {
    if (!str || str.length <= maxLength) return str;
    return str.substring(0, maxLength) + "...";
  };

  const renderMobileContent = () => (
    <div
      className={`fixed inset-x-0 bottom-0 transform transition-transform duration-300 ease-in-out ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`}
      style={{
        maxHeight: "90vh",
        borderTopLeftRadius: "16px",
        borderTopRightRadius: "16px",
        backgroundColor: "white",
      }}
    >
      <div className="h-1.5 w-12 bg-gray-300 rounded-full mx-auto mt-2 mb-2" />

      <div
        className="overflow-y-auto h-full"
        style={{ maxHeight: "calc(90vh - 100px)" }}
      >
        <div className="flex justify-between items-start p-4 rounded-t-2xl bg-white relative">
          <div className="flex items-center space-x-2">
            <div className="flex-col space-y-1">
              {selectedRowData?.eventDetails?.priority === 0 ? null : (
                <Label
                  textColor={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.textColor
                  }
                  backgroundColor={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.backgroundColor
                  }
                  text={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.label
                  }
                  borderRadius="rounded-md mr-2"
                  showCircle="true"
                />
              )}

              <Label
                textColor="text-purple-600"
                backgroundColor="bg-purple-100"
                text={
                  selectedRowData?.eventDetails?.eventType === "1"
                    ? "External"
                    : selectedRowData?.eventDetails?.eventType === "2"
                      ? "Internal"
                      : selectedRowData?.eventDetails?.eventType === "3"
                        ? "Persnal"
                        : "External"
                }
                borderRadius="rounded-md"
              />
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 border border-primary-mogrey rounded-full absolute top-4 right-4"
          >
            <RxCross2 className="w-3 h-3" />
          </button>
        </div>

        <div className="px-4 py-3">
          <div className="flex pb-2">
            <img
              src={companyImage}
              alt="companyImage"
              className="w-8 h-8 rounded-full"
            />
            <div className="ml-2">
              <h2 className="text-xl break-all break-words font-bold text-black">
                {getCompanyNameById(
                  selectedRowData?.clientDetails?.[0]?.companyId
                ) || "N/A"}
              </h2>
            </div>
          </div>
          <div className="mb-4">
            <p className="text-md break-all break-words font-semibold text-black">
              {selectedRowData?.eventDetails?.title}
            </p>
            <EventDescription descriptionWithLinks={descriptionWithLinks} />
          </div>
          <div className="mt-4 flex items-center space-x-2 overflow-x-auto whitespace-nowrap">
            {selectedRowData?.clientDetails.map((item, index) => (
              <UserTags
                key={index}
                icon={item?.clientName ? getInitials(item.clientName) : "U"}
                name={item?.clientName}
                isBorder={true}
                tagWidth="w-auto"
                borderRadius="rounded-lg"
                borderColor="border-primary-mogrey"
                position={item?.clientDesignation}
              />
            ))}
          </div>

          <div className="mt-4">
            <div className="border-b border-primary-mogrey">
              <button
                onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                className="w-full py-3 flex justify-between items-center"
              >
                <span className="font-semibold">Event Details</span>
                {isDetailsOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}
              </button>
              {isDetailsOpen && (
                <div className="pb-4">
                  <div className="space-y-3">
                    <hr className="my-2 border-primary-mogrey" />
                    <h3 className="text-base font-semibold text-black font-lato mb-2">
                      Time & Location
                    </h3>
                    <div className="flex items-start space-x-3 py-2 border-t">
                      <FaRegClock className="mt-1" />
                      <div>
                        <p className="text-xs text-primary-moSgrey">One Time</p>
                        <p className="text-black text-sm font-medium">
                          {new Date(
                            selectedRowData?.eventDetails?.startDate
                          ).toLocaleString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}{" "}
                          |{" "}
                          {new Date(selectedRowData?.eventDetails?.startDate)
                            .toLocaleString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })
                            .toLowerCase()}{" "}
                          -
                          {new Date(selectedRowData?.eventDetails?.endDate)
                            .toLocaleString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })
                            .toLowerCase()}
                        </p>
                      </div>
                    </div>

                    {(isEmployeeData &&
                      selectedRowData?.retry?.statusId === 1) ||
                    !isEmployeeData ? (
                      <div className="flex items-center space-x-3 py-2 border-t">
                        <LuVideo className="mt-1" />
                        <div className="flex-1">
                          {isValidUrl(
                            selectedRowData?.eventDetails?.meetingLink
                          ) ? (
                            <>
                              <p className="text-xs text-primary-moSgrey">
                                Online
                              </p>
                              <span
                                className="text-primary-moSblue hover:underline w-48 text-sm"
                                title={
                                  selectedRowData?.eventDetails?.meetingLink
                                }
                              >
                                {truncateString(
                                  selectedRowData?.eventDetails?.meetingLink,
                                  30
                                )}
                              </span>
                            </>
                          ) : (
                            <p className="text-sm">
                              No meeting link available.
                            </p>
                          )}
                        </div>
                        {isValidUrl(selectedRowData?.eventDetails?.meetingLink) ? (
                          <CustomButton
                            borderColor="border-primary-mogrey"
                            bgClr="bg-white"
                            txtClr="text-black"
                            btnWidth="w-24"
                            textSize="text-sm"
                            label="Copy Link"
                            handleClick={() => {
                              isValidUrl(
                                selectedRowData?.eventDetails?.meetingLink
                              )
                                ? navigator.clipboard
                                    .writeText(
                                      selectedRowData?.eventDetails?.meetingLink
                                    )
                                    .then(() => {
                                      toast.success(
                                        "Link copied to clipboard!"
                                      );
                                    })
                                    .catch(() => {
                                      toast.error(
                                        "Failed to copy the link. Please try again."
                                      );
                                    })
                                : toast.error(
                                    "Failed to copy the link. Please try again."
                                  );
                            }}
                          />
                        ) : null}
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3 py-2 border-t">
                        <LuVideo className="mt-1" />
                        <div>
                          <p className="text-xs text-primary-moSgrey">Online</p>
                          <p className="text-sm text-primary-moSgrey">
                            {isValidUrl(
                              selectedRowData?.eventDetails?.meetingLink
                            )
                              ? `You need to be accepted to access the link.`
                              : `No meeting link available.`}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center space-x-3 py-2 border-t">
                      <GrLocation size={20} className="mt-1" />
                      <div>
                        <p className="text-xs text-primary-moSgrey">Location</p>
                        <p className="text-black break-all break-words font-lato text-sm font-medium">
                          {selectedRowData?.eventDetails?.location
                            ? selectedRowData?.eventDetails?.location
                            : "No location available"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div
              className={
                selectedRowData?.retry?.statusId === 1 && isMobileView
                  ? ""
                  : "border-b border-primary-mogrey"
              }
            >
              <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className="w-full py-3 flex justify-between items-center"
              >
                <span className="font-semibold">
                  Requester & Message to Join
                </span>
                {isChatOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}
              </button>
              {isChatOpen && (
                <div className="pb-4">
                  <ChatComponent
                    selectedRowData={selectedRowData}
                    refreshData={refreshData}
                    isEmployeeData={isEmployeeData}
                    onClose={onClose}
                  />
                </div>
              )}
            </div>
          </div>

          {shouldShowAttachments && (
            <Attachments attachmentsData={selectedRowData} />
          )}
        </div>

        <div className="p-4 border-t border-primary-mogrey mt-4">
          {isEmployeeData ? null : (
            <div className="grid grid-cols-2 gap-3 mb-3">
              <CustomButton
                bgClr="bg-white"
                borderColor="border-primary-mogrey"
                txtClr="text-black"
                icon={SlPencil}
                label="Modify Event"
                handleClick={handleUpdateEvent}
                btnPadding="px-3"
                btnHeight="h-9"
                btnWidth="w-full sm:min-w-[10rem]"
                iconWidth="w-4"
                iconHeight="h-4"
                textSize="text-sm font-semibold"
              />
              <CustomButton
                bgClr="bg-white"
                borderColor="border-primary-mogrey"
                txtClr="text-black"
                handleClick={handleCancelEvent}
                icon={MdOutlineCancel}
                label="Cancel Event"
                btnPadding="px-3"
                btnHeight="h-9"
                btnWidth="w-full min-w-[10rem]"
                iconWidth="w-5"
                iconHeight="h-5"
                textSize="text-sm font-semibold"
              />
            </div>
          )}
          {(isEmployeeData && selectedRowData?.retry?.statusId === 1) ||
          !isEmployeeData ? (
            <CustomButton
              label="Join Now"
              borderColor="border-primary-moSblue"
              bgClr="bg-white"
              txtClr="text-primary-moSblue"
              btnWidth="w-full"
              handleClick={() => {
                const meetingLink = selectedRowData?.eventDetails?.meetingLink;
                if (isValidUrl(meetingLink)) {
                  window.open(meetingLink, "_blank");
                } else {
                  toast.error("Invalid Meeting Link");
                }
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      if (isMobileView) {
        setIsVisible(false);
        setTimeout(onClose, 300);
      } else {
        onClose();
      }
    }
  };
  const shouldShowAttachments =
    selectedRowData?.eventDetails?.attachmentLinks?.length > 0 &&
    (!isEmployeeData || selectedRowData?.retry?.statusId === 1);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-hidden"
      onClick={handleBackdropClick}
    >
      {isMobileView ? (
        renderMobileContent()
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white min-w-[50rem] max-w-[65vw] 
          max-h-[80vh] rounded-lg p-4 overflow-y-auto"
        >
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <img
                src={companyImage}
                alt="companyImage"
                className="w-8 h-8 rounded-full"
              />
              <div>
                <h2 className="text-lg break-all break-words font-bold text-black">
                  {getCompanyNameById(
                    selectedRowData?.clientDetails?.[0]?.companyId
                  ) || "N/A"}
                </h2>
              </div>
            </div>

            <div className="flex gap-2">
              {selectedRowData?.eventDetails?.priority === 0 ? null : (
                <Label
                  textColor={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.textColor
                  }
                  backgroundColor={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.backgroundColor
                  }
                  text={
                    getPriorityLabel(selectedRowData?.eventDetails?.priority)
                      ?.label
                  }
                  borderRadius="rounded-md"
                  showCircle="true"
                />
              )}
              {selectedRowData?.eventDetails?.eventType && (
                <Label
                  textColor="text-purple-600"
                  backgroundColor="bg-purple-100"
                  text={
                    selectedRowData?.eventDetails?.eventType === "1"
                      ? "External"
                      : selectedRowData?.eventDetails?.eventType === "2"
                        ? "Internal"
                        : selectedRowData?.eventDetails?.eventType === "3"
                          ? "Persnal"
                          : "External"
                  }
                  borderRadius="rounded-md"
                />
              )}
              {isEmployeeData ? null : (
                <div className="flex gap-2">
                  <CustomButton
                    bgClr="bg-white"
                    borderColor="border-primary-mogrey"
                    txtClr="text-black text-sm text-bold"
                    iconHeight="h-4"
                    handleClick={handleUpdateEvent}
                    btnHeight="h-[35px]"
                    btnWidth="w-[100px]"
                    iconWidth="w-4"
                    icon={SlPencil}
                    label="Modify"
                  />
                  <CustomButton
                    bgClr="bg-white"
                    btnHeight="h-[35px]"
                    btnWidth="w-[100px]"
                    handleClick={handleCancelEvent}
                    borderColor="border-primary-mogrey"
                    txtClr="text-black text-sm text-bold"
                    icon={MdOutlineCancel}
                    label="Cancel"
                  />
                </div>
              )}
              <button
                onClick={onClose}
                className="p-2 ml-2 border border-primary-mogrey rounded-full"
              >
                <RxCross2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="mb-2">
            <p className="text-lg break-all break-words font-semibold text-black">
              {selectedRowData?.eventDetails?.title}
            </p>
          </div>
          <EventDescription descriptionWithLinks={descriptionWithLinks} />
          <div className="mt-4 flex items-center space-x-2 overflow-x-auto whitespace-nowrap">
            {selectedRowData?.clientDetails.map((item, index) => (
              <UserTags
                key={index}
                icon={item?.clientName ? getInitials(item.clientName) : "U"}
                name={item?.clientName}
                isBorder={true}
                tagWidth="w-auto"
                borderRadius="rounded-lg"
                borderColor="border-primary-mogrey"
                position={item?.clientDesignation}
              />
            ))}
          </div>
          <hr className="my-2 border-primary-mogrey" />
          <div className="w-full flex justify-between space-x-4">
            <div className="w-2/3">
              <div className="">
                <h3 className="text-base font-semibold text-black font-lato mb-2">
                  Time & Location
                </h3>

                <div className="flex items-center space-x-3 py-2 border-t">
                  <FaRegClock />
                  <div>
                    <p className="text-xs font-lato font-base text-primary-moSgrey">
                      One Time
                    </p>
                    <p className="text-black text-sm font-medium font-lato">
                      {new Date(
                        selectedRowData?.eventDetails?.startDate
                      ).toLocaleString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      |{" "}
                      {new Date(selectedRowData?.eventDetails?.startDate)
                        .toLocaleString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                        .toLowerCase()}{" "}
                      -
                      {new Date(selectedRowData?.eventDetails?.endDate)
                        .toLocaleString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                        .toLowerCase()}
                    </p>
                  </div>
                </div>

                {(isEmployeeData && selectedRowData?.retry?.statusId === 1) ||
                !isEmployeeData ? (
                  <div className="flex items-center space-x-3 py-2 border-t">
                    <LuVideo size={20} />
                    <div className="flex-1">
                      {isValidUrl(
                        selectedRowData?.eventDetails?.meetingLink
                      ) ? (
                        <>
                          <p className="text-xs text-primary-moSgrey">Online</p>
                          <span
                            className="text-primary-moSblue hover:underline w-48 text-sm"
                            title={selectedRowData?.eventDetails?.meetingLink}
                          >
                            {truncateString(
                              selectedRowData?.eventDetails?.meetingLink,
                              30
                            )}
                          </span>
                        </>
                      ) : (
                        <p className="text-sm">No meeting link available.</p>
                      )}
                    </div>
                    {isValidUrl(selectedRowData?.eventDetails?.meetingLink) ? (
                      <CustomButton
                        borderColor="border-primary-mogrey"
                        bgClr="bg-white"
                        txtClr="text-black"
                        btnWidth="w-24"
                        textSize="text-sm"
                        label="Copy Link"
                        handleClick={() => {
                          isValidUrl(selectedRowData?.eventDetails?.meetingLink)
                            ? navigator.clipboard
                                .writeText(
                                  selectedRowData?.eventDetails?.meetingLink
                                )
                                .then(() => {
                                  toast.success("Link copied to clipboard!");
                                })
                                .catch(() => {
                                  toast.error(
                                    "Failed to copy the link. Please try again."
                                  );
                                })
                            : toast.error("Invalid Link");
                        }}
                      />
                    ) : null}
                  </div>
                ) : (
                  <div className="flex items-center space-x-3 py-2 border-t">
                    <LuVideo size={20} />
                    <div>
                      <p className="text-xs text-primary-moSgrey">Online</p>
                      <p className="text-sm text-primary-moSgrey">
                        {isValidUrl(selectedRowData?.eventDetails?.meetingLink)
                          ? `You need to be accepted to access the link.`
                          : `No meeting link available.`}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 py-3 border-t">
                  <GrLocation size={20} className="flex-shrink-0" />
                  <div>
                    <p className="text-xs font-lato font-base text-primary-moSgrey">
                      Location
                    </p>
                    <p className="text-black break-all break-words font-lato text-sm font-medium">
                      {selectedRowData?.eventDetails?.location
                        ? selectedRowData?.eventDetails?.location
                        : "No Location Available"}
                    </p>
                  </div>
                </div>
                <hr className="my-2 border-primary-mogrey" />
              </div>
              {selectedRowData?.eventDetails?.attachmentLinks?.length > 0 &&
                (!isEmployeeData ||
                  (isEmployeeData &&
                    selectedRowData?.retry?.statusId === 1)) && (
                  <Attachments attachmentsData={selectedRowData} />
                )}
              <div className="bottom-0 left-0 right-0 bg-white p-4">
                {(isEmployeeData && selectedRowData?.retry?.statusId === 1) ||
                !isEmployeeData ? (
                  <CustomButton
                    label="Join Now"
                    borderColor="border-primary-moSblue"
                    bgClr="bg-white"
                    txtClr="text-primary-moSblue"
                    btnWidth="w-full"
                    handleClick={() => {
                      const meetingLink =
                        selectedRowData?.eventDetails?.meetingLink;
                      if (isValidUrl(meetingLink)) {
                        window.open(meetingLink, "_blank");
                      } else {
                        toast.error("Invalid Meeting Link");
                      }
                    }}
                  />
                ) : null}
              </div>
            </div>
            <div className="h-[415px] w-px bg-primary-mogrey"></div>
            <div className="w-1/2 rounded-lg">
              <p className="text-base font-bold font-lato text-black mb-2">
                Requester & Message to Join
              </p>
              <hr className="my-2 border-primary-mogrey" />
              <ChatComponent
                selectedRowData={selectedRowData}
                refreshData={refreshData}
                isEmployeeData={isEmployeeData}
                onClose={onClose}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailsPopup;
