import React, { useState, useEffect, useRef } from "react";
import CustomButton from "../../custom/CustomButton";
import { fetchCompanies } from "../../../redux/slices/CompanySlice";
import { useDispatch, useSelector } from "react-redux";
import EventDetailsPopup from "../EventDetailsPopup";
import WithdrawPopup from "../../Explore/ExploreContent/WithdrawPopup";
import { toast } from "react-toastify";
import { meetingRequest } from "../../../redux/slices/DashboardSlice";
import { askToJoinMeeting } from "../../../redux/slices/MeetingSlice";
import ProfileCardPopup from "../../UserInfo/ProfileCardPopup";
import Loader from "../../custom/Loader/Loader";

const DashboardTable = ({
  activeTab,
  activeStatus,
  isEmployeeData,
  refreshData,
}) => {
  const dispatch = useDispatch();

  const [selectedRowData, setSelectedRowData] = useState(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isUserInfoPopupOpen, setIsUserInfoPopupOpen] = useState(false);
  const [position, setPosition] = useState({});
  const [loading, setLoading] = useState(false);
  const [isConfirmPopupOpen, setIsConfirmPopupOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const { userEmail } = useSelector((state) => state.user);
  const userInfoPopupRef = useRef(null);
  const [disabledButtons, setDisabledButtons] = useState({});
  const [hoveredUserInfo, setHoveredUserInfo] = useState("");

  const companies = useSelector((state) => state.companies.data);
  const filteredDashboardEvents = useSelector(
    (state) => state.dashboardFilter.filteredDashboardEvents
  );

  const handleRowClick = (rowData) => {
    setSelectedRowData(rowData);
    setIsPopupOpen(true);
  };

  const getRetryMessage = (event, retry) => {
    if (!event || !retry) return "N/A";

    const matchingRequest = event?.eventRetryRequest?.find(
      (request) => request.requesterEmail === retry?.requesterEmail
    );

    if (!matchingRequest?.id) return "N/A";

    const matchingMessage = event?.eventRetryTrail
      ?.slice()
      .reverse()
      .find((msg) => msg?.meetingEventRetryId === matchingRequest?.id);

    if (!matchingMessage) return "N/A";

    if (retry?.statusId === 3) {
      return matchingMessage?.requesterMessage?.trim() || "N/A";
    }

    if (retry?.statusId === 1) {
      const latestRequesterMessage = event?.eventRetryTrail
        ?.slice()
        .reverse()
        .find(
          (msg) =>
            msg?.meetingEventRetryId === matchingRequest?.id &&
            msg?.requesterMessage?.trim()
        );

      return latestRequesterMessage?.requesterMessage?.trim() || "N/A";
    }

    if (retry?.statusId === 2) {
      const nonEmptyOrganiserMessage = event?.eventRetryTrail
        ?.slice()
        .reverse()
        .find(
          (msg) =>
            msg?.meetingEventRetryId === matchingRequest?.id &&
            msg?.requesterMessage?.trim()
        );

      return nonEmptyOrganiserMessage?.requesterMessage?.trim() || "N/A";
    }

    return "N/A";
  };

  const handleOpenUserInfoPopup = (userInfo, e, event) => {
    const rect = e.target.getBoundingClientRect();
    const popupWidth = 200;
    const popupHeight = 150;
    const viewportWidth = window.outerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.left + window.scrollX + rect.width + 10;
    let top = rect.top + window.scrollY + 30;
    if (left + popupWidth > viewportWidth) {
      left = rect.left + window.scrollX - popupWidth - 10;
    }

    if (top + popupHeight > viewportHeight) {
      top = rect.top + window.scrollY - popupHeight - 10;
    }
    setPosition({ top, left });

    let emailToFormat;
    if (userInfo?.requesterEmail && activeTab === "received") {
      emailToFormat = userInfo.requesterEmail;
    }
    if (event?.organiserEmail && activeTab === "sent") {
      emailToFormat = event.organiserEmail;
    }

    setHoveredUserInfo(emailToFormat);
    setIsUserInfoPopupOpen(true);
  };

  const handleMouseLeave = (e) => {
    if (
      userInfoPopupRef.current &&
      !userInfoPopupRef.current.contains(e.relatedTarget)
    ) {
      setIsUserInfoPopupOpen(false);
      setHoveredUserInfo(null);
    }
  };

  const handleCloseUserInfoPopup = () => {
    setIsUserInfoPopupOpen(false);
    setHoveredUserInfo(null);
  };

  const getLastRetryCount = (eventRetryTrail) => {
    if (!eventRetryTrail || eventRetryTrail.length === 0) return 0;
    const lastRetry = eventRetryTrail[eventRetryTrail.length - 1];
    return lastRetry.retryCount || 0;
  };

  const getCompanyNameById = (companyId) => {
    const company = companies.find((c) => c.id === companyId);
    return company ? company.name : "N/A";
  };

  const handleApiCall = (retryId, action, message) => {
    if (disabledButtons[retryId]) return;

    setDisabledButtons((prev) => ({ ...prev, [retryId]: true }));

    setLoading(true);
    const eventId = retryId;
    const requesterEmail = userEmail;
    const requesterMessage = message || "";

    if (action === 6 || action === 7) {
      const requestBody = {
        eventId,
        requesterEmail,
        requesterMessage,
        action,
      };

      dispatch(askToJoinMeeting(requestBody))
        .then((response) => {
          const { payload } = response;
          const statusCode =
            payload?.statusCode || response?.meta?.requestStatus;
          const apiMessage =
            payload?.message ||
            (statusCode === 200 || statusCode === "fulfilled"
              ? "Action completed successfully!"
              : "Something went wrong. Please try again.");

          if (statusCode === 200 || statusCode === "fulfilled") {
            toast.success(
              payload?.message ||
                (action === 7
                  ? "Request withdrawn successfully!"
                  : action === 6
                    ? "Request re-initiated successfully!"
                    : apiMessage)
            );
            refreshData();
          } else {
            toast.error("Something went wrong. Please try again.");
            setDisabledButtons((prev) => ({ ...prev, [retryId]: false }));
          }
        })
        .catch((error) => {
          toast.error("Failed to process your request. Please try again.");
          setDisabledButtons((prev) => ({ ...prev, [retryId]: false }));
        })
        .finally(() => setLoading(false));
    } else {
      const requestBody = {
        retryId,
        action,
        organiserMessage: message || "",
      };

      dispatch(meetingRequest(requestBody))
        .then((response) => {
          const { payload } = response;
          const statusCode =
            payload?.statusCode || response?.meta?.requestStatus;
          const apiMessage =
            payload?.message ||
            (statusCode === 200 || statusCode === "fulfilled"
              ? "Action completed successfully!"
              : "Something went wrong. Please try again.");

          if (statusCode === 200 || statusCode === "fulfilled") {
            toast.success(
              action === 1
                ? payload?.message || "Meeting accepted successfully!"
                : action === 2
                  ? payload?.message || "Meeting declined successfully!"
                  : action === 4
                    ? payload?.message || "Acceptance revoked successfully!"
                    : action === 5
                      ? payload?.message || "Decline revoked successfully!"
                      : apiMessage
            );
            refreshData();
          } else {
            toast.error("Something went wrong. Please try again.");
          }
        })
        .catch((error) => {
          toast.error("Failed to process your request. Please try again.");
        })
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    if (filteredDashboardEvents) {
      const initialDisabledState = {};
      filteredDashboardEvents.forEach((event) => {
        if (event.eventRetryRequest && event.eventRetryRequest.length > 0) {
          event.eventRetryRequest.forEach((request) => {
            initialDisabledState[request.id] = false;
          });
        }
      });
      setDisabledButtons(initialDisabledState);
    }
  }, [filteredDashboardEvents]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isUserInfoPopupOpen &&
        userInfoPopupRef.current &&
        !userInfoPopupRef.current.contains(event.target)
      ) {
        setIsUserInfoPopupOpen(false);
        setHoveredUserInfo(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserInfoPopupOpen]);

  useEffect(() => {
    const fetchData = async () => {
      dispatch(fetchCompanies());
    };
    fetchData();
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        userInfoPopupRef.current &&
        !userInfoPopupRef.current.contains(event.target)
      ) {
        setIsUserInfoPopupOpen(false);
        setHoveredUserInfo(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userInfoPopupRef]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        userInfoPopupRef.current &&
        !userInfoPopupRef.current.contains(event.target)
      ) {
        handleCloseUserInfoPopup();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isUserInfoPopupOpen &&
        userInfoPopupRef.current &&
        !userInfoPopupRef.current.contains(event.target)
      ) {
        setIsUserInfoPopupOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserInfoPopupOpen]);

  if (isMobileView) {
    return (
      <>
        {loading && <Loader />}
        <div className="flex flex-col p-4 pb-20">
          {filteredDashboardEvents && filteredDashboardEvents.length > 0 ? (
            filteredDashboardEvents.map((event, eventIndex) => {
              const retryCount = getLastRetryCount(event.eventRetryTrail);
              const isDisabled = retryCount >= 2;

              const matchingRequests =
                event?.eventRetryRequest?.filter((retry) => {
                  return (
                    (activeStatus === "pending" && retry.statusId === 3) ||
                    (activeStatus === "accepted" && retry.statusId === 1) ||
                    (activeStatus === "declined" && retry.statusId === 2)
                  );
                }) || [];

              return matchingRequests.length > 0
                ? matchingRequests.map((retry, retryIndex) => {
                    const key = `${eventIndex}-${retryIndex}`;
                    return (
                      <div
                        key={key}
                        className="w-full max-w-sm mx-auto border border-gray-300 rounded-[1rem] 
                      shadow-md p-4 bg-white relative mb-8"
                      >
                        <span
                          className={`absolute top-0 right-0 text-xs px-2 py-1 text-white font-bold  
                         rounded-tr-[0.938rem] rounded-bl-[0.5rem]
                      ${
                        activeStatus === "pending"
                          ? "bg-primary-moOrange"
                          : activeStatus === "accepted"
                            ? "bg-primary-moSDarkGreen"
                            : "bg-primary-moSred"
                      }`}
                        >
                          {activeStatus.toUpperCase()}
                        </span>

                        <div className="flex items-center gap-4">
                          <div
                            className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center 
                            text-white cursor-pointer mt-1"
                            onMouseEnter={(e) => {
                              if (!isMobileView && event?.eventDetails) {
                                handleOpenUserInfoPopup(
                                  retry,
                                  e,
                                  event.eventDetails
                                );
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isMobileView) handleMouseLeave(e);
                            }}
                            onClick={(e) => {
                              if (isMobileView) {
                                if (
                                  isUserInfoPopupOpen &&
                                  hoveredUserInfo === retry
                                ) {
                                  handleCloseUserInfoPopup();
                                } else if (event?.eventDetails) {
                                  handleOpenUserInfoPopup(
                                    retry,
                                    e,
                                    event.eventDetails
                                  );
                                }
                              }
                            }}
                          >
                            {`${isEmployeeData ? event?.eventDetails?.organiserName?.[0] : retry?.employeeName?.[0] || ""}`}
                          </div>

                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {isEmployeeData
                                ? event?.eventDetails?.organiserName
                                : retry.employeeName}
                            </h3>
                            <h6 className="font text-xs text-gray-500">
                            {isEmployeeData
                          ? event?.eventDetails?.organiserDesignation
                          : retry?.designationName}
                            </h6>
                            <p className="text-sm text-gray-600">
                              {retry.designationName}
                            </p>
                          </div>
                        </div>
                        <hr className="my-2 border-t border-gray-300 mt-3 mb-3" />
                        <h3 className="font-bold break-all break-words whitespace-wrap text-lg text-gray-800">
                          {event?.eventDetails?.title
                            ? event?.eventDetails?.title
                            : "No Title"}
                        </h3>
                        <h1 className="text-sm font-semibold text-black truncate mt-2">
                        {event?.clientDetails?.[0]?.clientName || "N/A"}
                        </h1>

                        <div className="mt-1 space-y-2 break-all break-words text-sm text-gray-600">
                          <p>
                          {event?.clientDetails?.[0]?.clientDesignation || "N/A"},
                         {getCompanyNameById(
                              event?.clientDetails?.[0]?.companyId
                            ) || "N/A"}
                          </p>

                          <hr className="my-2 border-t border-gray-300" />
                          <p
                            className={`text-sm font-semibold text-black px-4 py-2 max-w-full  h-[2.75rem]
                            overflow-hidden text-ellipsis whitespace-nowrap md:whitespace-normal md:break-words md:truncate
                                rounded-lg flex items-center
                              ${
                                activeStatus === "pending"
                                  ? "bg-primary-molightOrange"
                                  : activeStatus === "accepted"
                                    ? "bg-primary-moSoftGreen"
                                    : "bg-primary-moSLightOrange"
                              }`}
                          >
                            {getRetryMessage(event, retry).length > 38
                              ? `${getRetryMessage(event, retry).substring(0, 40)}...`
                              : getRetryMessage(event, retry)}
                          </p>
                        </div>
                        <div className="flex justify-between mt-4 gap-2">
                          {activeTab === "received" ? (
                            activeStatus === "accepted" ? (
                              <CustomButton
                                label="Revoke Acceptance"
                                bgClr="bg-white"
                                btnWidth="w-full"
                                fontWeight="font-bold"
                                txtClr="text-red-600"
                                btnHeight="h-10"
                                borderColor="border-red-600"
                                btnBorderRadius="rounded-lg"
                                disabled={
                                  disabledButtons[
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    )?.id || event?.eventRetryRequest?.[0]?.id
                                  ]
                                }
                                handleClick={(e) => {
                                  const matchingRequest =
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    );

                                  if (matchingRequest) {
                                    handleApiCall(matchingRequest.id, 4, "");
                                  } else {
                                    handleApiCall(
                                      event?.eventRetryRequest?.[0]?.id,
                                      4,
                                      ""
                                    );
                                  }
                                }}
                                additionalStyles="font-semibold border-2"
                              />
                            ) : activeStatus === "declined" ? (
                              <CustomButton
                                label="Revoke Decline"
                                bgClr="bg-white"
                                fontWeight="font-bold"
                                btnWidth="w-full"
                                txtClr="text-green-600"
                                btnHeight="h-10"
                                borderColor="border-green-600"
                                btnBorderRadius="rounded-lg"
                                disabled={
                                  disabledButtons[
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    )?.id || event?.eventRetryRequest?.[0]?.id
                                  ]
                                }
                                handleClick={(e) => {
                                  const matchingRequest =
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    );

                                  if (matchingRequest) {
                                    handleApiCall(matchingRequest.id, 5, "");
                                  } else {
                                    handleApiCall(
                                      event?.eventRetryRequest?.[0]?.id,
                                      5,
                                      ""
                                    );
                                  }
                                }}
                                additionalStyles="font-semibold border-2"
                              />
                            ) : (
                              <>
                                <CustomButton
                                  label="Accept"
                                  bgClr="bg-primary-moSDarkGreen"
                                  btnWidth="w-full"
                                  fontWeight="font-bold"
                                  btnHeight="h-10"
                                  btnBorderRadius="rounded-lg"
                                  txtClr="text-white"
                                  disabled={
                                    disabledButtons[
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      )?.id || event?.eventRetryRequest?.[0]?.id
                                    ]
                                  }
                                  handleClick={(e) => {
                                    const matchingRequest =
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      );

                                    if (matchingRequest) {
                                      handleApiCall(matchingRequest.id, 1, "");
                                    } else {
                                      handleApiCall(
                                        event?.eventRetryRequest?.[0]?.id,
                                        1,
                                        ""
                                      );
                                    }
                                  }}
                                />
                                <CustomButton
                                  label="Decline"
                                  bgClr="bg-primary-moDarkRed"
                                  fontWeight="font-bold"
                                  btnWidth="w-full"
                                  btnHeight="h-10"
                                  btnBorderRadius="rounded-lg"
                                  txtClr="text-white"
                                  handleClick={() => {
                                    const matchingRequest =
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      );

                                    handleRowClick({
                                      ...event,
                                      isDisabled,
                                      matchingRequest,
                                      retry,
                                      activeStatus,
                                      activeTab,
                                    });
                                  }}
                                />
                              </>
                            )
                          ) : activeStatus === "accepted" ? (
                            <></>
                          ) : activeStatus === "declined" ? (
                            <CustomButton
                              label="Re-initiate Request"
                              bgClr={
                                isDisabled
                                  ? "bg-primary-mogrey"
                                  : "bg-primary-moSDarkGreen"
                              }
                              btnWidth="w-full"
                              btnHeight="h-10"
                              fontWeight="font-bold"
                              disabled={isDisabled}
                              btnBorderRadius="rounded-lg"
                              txtClr={
                                isDisabled
                                  ? "text-primary-moSdarkGrey"
                                  : "text-white"
                              }
                              handleClick={() =>
                                handleRowClick({
                                  ...event,
                                  isDisabled,
                                  retry,
                                  activeStatus,
                                  activeTab,
                                })
                              }
                              additionalStyles="font-semibold"
                            />
                          ) : (
                            <CustomButton
                              label="Withdraw Request"
                              bgClr="bg-white"
                              fontWeight="font-bold"
                              borderColor="border-red-600"
                              txtClr="text-red-600"
                              btnWidth="w-full"
                              btnHeight="h-10"
                              btnBorderRadius="rounded-lg"
                              additionalStyles="font-semibold border-2"
                              handleClick={(e) => {
                                setSelectedRowData({
                                  retry,
                                });
                                setTimeout(
                                  () => setIsConfirmPopupOpen(true),
                                  0
                                );
                              }}
                            />
                          )}
                          <CustomButton
                            label="Details"
                            bgClr="bg-white"
                            borderColor="border-gray-300"
                            txtClr="text-black"
                            fontWeight="font-semibold"
                            btnWidth={
                              activeStatus === "accepted" ? "w-full" : "w"
                            }
                            btnHeight="h-10"
                            btnBorderRadius="rounded-lg"
                            additionalStyles="font-semibold border-2"
                            handleClick={() => {
                              const matchingRequest =
                                event?.eventRetryRequest?.find(
                                  (request) =>
                                    request.requesterEmail ===
                                    retry?.requesterEmail
                                );

                              handleRowClick({
                                ...event,
                                retry,
                                matchingRequest,
                                isDisabled,
                                activeStatus,
                                activeTab,
                              });
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                : null;
            })
          ) : (
            <div className="text-center text-gray-600 font-semibold mt-4">
              No Data Available
            </div>
          )}
          {isUserInfoPopupOpen && hoveredUserInfo !== "" && (
            <ProfileCardPopup
              emailToFormat={hoveredUserInfo}
              onClose={handleCloseUserInfoPopup}
              position={position}
            />
          )}
          {isPopupOpen && selectedRowData && (
            <EventDetailsPopup
              selectedRowData={selectedRowData}
              isEmployeeData={isEmployeeData}
              refreshData={refreshData}
              onClose={() => setIsPopupOpen(false)}
            />
          )}
          {isConfirmPopupOpen && (
            <WithdrawPopup
              isOpen={isConfirmPopupOpen}
              onClose={() => setIsConfirmPopupOpen(false)}
              eventId={selectedRowData?.retry?.eventId}
              userEmail={selectedRowData?.retry?.requesterEmail}
              handleRefresh={refreshData}
            />
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {loading && <Loader />}
      <div className="overflow-x-auto overflow-y-auto pb-20">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-4 py-2 text-sm font-normal">
                {isEmployeeData ? "Organiser Name" : "Requestor Name"}
              </th>
              <th className="px-4 py-2 text-sm font-normal">Designation</th>
              <th className="px-4 py-2 text-sm font-normal">Department</th>
              <th className="px-4 py-2 text-sm font-normal">Event Date</th>
              <th className="px-4 py-2 text-sm font-normal">Company Name</th>
              <th className="px-4 py-2 text-sm font-normal">Client Name</th>
              <th className="px-4 py-2 text-sm font-normal">
                Client's Designation
              </th>
              <th className="px-4 py-2 text-sm font-normal">
                {"Request Message"}
              </th>
              <th className="px-4 py-2 text-sm font-normal text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredDashboardEvents?.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  No data found
                </td>
              </tr>
            ) : (
              filteredDashboardEvents?.map((event, eventIndex) => {
                const retryCount = getLastRetryCount(event.eventRetryTrail);
                const isDisabled = retryCount >= 2;

                const matchingRequests =
                  event?.eventRetryRequest?.filter((retry) => {
                    return (
                      (activeStatus === "pending" && retry.statusId === 3) ||
                      (activeStatus === "accepted" && retry.statusId === 1) ||
                      (activeStatus === "declined" && retry.statusId === 2)
                    );
                  }) || [];
                return matchingRequests?.map((retry, retryIndex) => {
                  const key = `${eventIndex}-${retryIndex}`;

                  return (
                    <tr key={key} className="hover:bg-gray-50 border text-left">
                      <td className="px-4 py-2 flex items-start gap-2 max-w-[160px]">
                        <div
                          className="w-8 h-8 rounded-full bg-gray-500 flex items-center 
                          justify-center text-white cursor-pointer mt-1"
                          onClick={(e) =>
                            handleOpenUserInfoPopup(
                              retry,
                              e,
                              event.eventDetails
                            )
                          }
                        >
                          {`${
                            isEmployeeData
                              ? event?.eventDetails?.organiserName?.[0]
                              : retry?.employeeName?.[0] || ""
                          }`}
                        </div>
                        <span
                          className="text-sm font-bold overflow-hidden text-ellipsis 
                          whitespace-normal break-words mt-[0.6rem]"
                          style={{
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            WebkitLineClamp: 2,
                          }}
                        >
                          {isEmployeeData
                            ? event?.eventDetails?.organiserName
                            : retry.employeeName}
                        </span>
                      </td>

                      <td className="px-4 py-2 text-sm truncate max-w-[120px]">
                        {isEmployeeData
                          ? event?.eventDetails?.organiserDesignation
                          : retry?.designationName}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        {isEmployeeData
                          ? event?.eventDetails?.organiserDepartment
                          : retry?.departmentName || "N/A"}
                      </td>
                      <td className="px-1 py-2 text-sm">
                        {new Date(event?.eventDetails?.startDate)
                          .toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                          .replace(/(\d{2}) (\w{3}) (\d{4})/, "$1 $2,$3")}
                      </td>

                      <td className="px-4 py-2 text-sm">
                        {getCompanyNameById(
                          event?.clientDetails?.[0]?.companyId
                        ) || "N/A"}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        {event?.clientDetails?.[0]?.clientName || "N/A"}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        {event?.clientDetails?.[0]?.clientDesignation || "N/A"}
                      </td>
                      <td className="px-4 py-2 text-sm truncate max-w-[180px]">
                        {getRetryMessage(event, retry)}
                      </td>

                      <td className="px-4 py-2 text-center">
                        <div className="flex gap-2 justify-center items-center">
                          {activeTab === "received" ? (
                            activeStatus === "accepted" ? (
                              <CustomButton
                                label="Revoke Acceptance"
                                bgClr={`bg-white`}
                                fontWeight="font-bold"
                                btnWidth="w-52"
                                txtClr={`text-primary-moSred`}
                                btnHeight="h-10"
                                borderColor={`border-primary-moSred`}
                                btnBorderRadius="rounded-md"
                                disabled={
                                  disabledButtons[
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    )?.id || event?.eventRetryRequest?.[0]?.id
                                  ]
                                }
                                handleClick={(e) => {
                                  const matchingRequest =
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    );

                                  if (matchingRequest) {
                                    handleApiCall(matchingRequest.id, 4, "");
                                  } else {
                                    handleApiCall(
                                      event?.eventRetryRequest?.[0]?.id,
                                      4,
                                      ""
                                    );
                                  }
                                }}
                              />
                            ) : activeStatus === "declined" ? (
                              <CustomButton
                                label="Revoke Decline"
                                bgClr="bg-white"
                                btnWidth="w-52"
                                fontWeight="font-bold"
                                txtClr="text-green-500"
                                btnHeight="h-10"
                                borderColor="border-green-500"
                                btnBorderRadius="rounded-md"
                                disabled={
                                  disabledButtons[
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    )?.id || event?.eventRetryRequest?.[0]?.id
                                  ]
                                }
                                handleClick={(e) => {
                                  const matchingRequest =
                                    event?.eventRetryRequest?.find(
                                      (request) =>
                                        request.requesterEmail ===
                                        retry?.requesterEmail
                                    );

                                  if (matchingRequest) {
                                    handleApiCall(matchingRequest.id, 5, "");
                                  } else {
                                    handleApiCall(
                                      event?.eventRetryRequest?.[0]?.id,
                                      5,
                                      ""
                                    );
                                  }
                                }}
                              />
                            ) : (
                              <>
                                <CustomButton
                                  label="Accept"
                                  bgClr="bg-green-500"
                                  fontWeight="font-bold"
                                  btnWidth="w-24"
                                  btnHeight="h-10"
                                  btnBorderRadius="rounded-md"
                                  disabled={
                                    disabledButtons[
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      )?.id || event?.eventRetryRequest?.[0]?.id
                                    ]
                                  }
                                  handleClick={(e) => {
                                    const matchingRequest =
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      );

                                    if (matchingRequest) {
                                      handleApiCall(matchingRequest.id, 1, "");
                                    } else {
                                      handleApiCall(
                                        event?.eventRetryRequest?.[0]?.id,
                                        1,
                                        ""
                                      );
                                    }
                                  }}
                                />
                                <CustomButton
                                  label="Decline"
                                  bgClr="bg-red-500"
                                  fontWeight="font-bold"
                                  btnWidth="w-24"
                                  btnHeight="h-10"
                                  btnBorderRadius="rounded-md"
                                  handleClick={() => {
                                    const matchingRequest =
                                      event?.eventRetryRequest?.find(
                                        (request) =>
                                          request.requesterEmail ===
                                          retry?.requesterEmail
                                      );
                                    handleRowClick({
                                      ...event,
                                      retry,
                                      isDisabled,
                                      matchingRequest,
                                      activeStatus,
                                      activeTab,
                                    });
                                  }}
                                />
                              </>
                            )
                          ) : activeStatus === "accepted" ? (
                            <CustomButton
                              label="Accepted"
                              bgClr="bg-green-100"
                              btnWidth="w-52"
                              fontWeight="font-bold"
                              txtClr="text-green-500"
                              btnHeight="h-10"
                              btnBorderRadius="rounded-md"
                              cursor=" cursor-default"
                            />
                          ) : activeStatus === "declined" ? (
                            <CustomButton
                              label="Re-initiate Request"
                              bgClr={
                                isDisabled
                                  ? "bg-primary-mogrey"
                                  : "bg-primary-moSDarkGreen"
                              }
                              btnWidth="w-full"
                              btnHeight="h-10"
                              fontWeight="font-bold"
                              disabled={isDisabled}
                              btnBorderRadius="rounded-lg"
                              txtClr={
                                isDisabled
                                  ? "text-primary-moSdarkGrey"
                                  : "text-white"
                              }
                              handleClick={() =>
                                handleRowClick({
                                  ...event,
                                  isDisabled,
                                  retry,
                                  activeStatus,
                                  activeTab,
                                })
                              }
                              additionalStyles="font-semibold"
                            />
                          ) : (
                            <CustomButton
                              label="Withdraw Request"
                              bgClr="bg-white"
                              fontWeight="font-bold"
                              borderColor="border-primary-moDarkRed"
                              txtClr="text-primary-moDarkRed"
                              btnWidth="w-52"
                              btnHeight="h-10"
                              btnBorderRadius="rounded-md"
                              handleClick={(e) => {
                                setSelectedRowData({ retry });
                                setTimeout(
                                  () => setIsConfirmPopupOpen(true),
                                  0
                                );
                              }}
                            />
                          )}
                          <CustomButton
                            label="Details"
                            bgClr="bg-white"
                            fontWeight="font-bold"
                            borderColor="border-gray-400"
                            txtClr="text-black"
                            btnWidth="w-24"
                            btnHeight="h-10"
                            btnBorderRadius="rounded-md"
                            handleClick={() => {
                              const matchingRequest =
                                event?.eventRetryRequest?.find(
                                  (request) =>
                                    request.requesterEmail ===
                                    retry?.requesterEmail
                                );

                              handleRowClick({
                                ...event,
                                retry,
                                isDisabled,
                                matchingRequest,
                              });
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                });
              })
            )}
          </tbody>
        </table>

        {isUserInfoPopupOpen && hoveredUserInfo !== "" && (
          <ProfileCardPopup
            emailToFormat={hoveredUserInfo}
            onClose={handleCloseUserInfoPopup}
            position={position}
          />
        )}
        {isPopupOpen && selectedRowData && (
          <EventDetailsPopup
            selectedRowData={selectedRowData}
            isEmployeeData={isEmployeeData}
            refreshData={refreshData}
            onClose={() => setIsPopupOpen(false)}
          />
        )}
        {isConfirmPopupOpen && (
          <WithdrawPopup
            isOpen={isConfirmPopupOpen}
            onClose={() => setIsConfirmPopupOpen(false)}
            eventId={selectedRowData?.retry?.eventId}
            userEmail={selectedRowData?.retry?.requesterEmail}
            handleRefresh={refreshData}
          />
        )}
      </div>
    </>
  );
};

export default DashboardTable;
