import React, { useState, useEffect, useMemo, useLayoutEffect } from "react";
import CustomButton from "../custom/CustomButton";
import { PlusIcon } from "@heroicons/react/24/outline";
import HeaderTab from "./HeaderTab";
import { ICONS } from "../../constants/icons";
import Profile from "./Profile";
import Notification from "./Notification";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import CalendarTabs from "../custom/CalendarTabs";
import { useDispatch, useSelector } from "react-redux";
import { parseJwt } from "../../utils/Token";
import { getInitials } from "../../utils/StringConvertor";
import { resetToToday } from "../../redux/slices/CalendarSlice";
import { fetchEmployeeDetails } from "../../redux/slices/EmployeeSlice";
import { toast } from "react-toastify";
import {
  onMessageReceived,
  startConnection,
  stopConnection,
} from "../../services/signalRService";

const Header = ({ pathname }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const location = useLocation();
  const isAdminPath = location.pathname.includes("/admin");

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [isHover] = useState(false);

  const activeTab = useSelector((state) => state.calendarTabs.activeTab);
  const rawSelectedDate = useSelector((state) => state.calendar.selectedDate);
  const { userName, userAzureId } = useSelector((state) => state.user);
  const empData = useSelector((state) => state.employees.employeeData);
  const { token } = useSelector((state) => state.user);
  const parsedTokenData = token ? parseJwt(token) : {};

  const selectedDate = useMemo(
    () => (rawSelectedDate ? new Date(rawSelectedDate) : null),
    [rawSelectedDate]
  );

  const today = new Date();
  const day = today.getDate();
  const month = today.toLocaleString("default", { month: "short" });
  const year = today.getFullYear();
  const weekday = today.toLocaleString("default", { weekday: "short" });
  const weekdayForMobile = today.toLocaleString("default", {
    weekday: "short",
  });
  const handleCreateEvent = () => {
    navigate("/createEvent");
  };

  const handleAddUser = () => {
    toast.info("Thanks for calling me");
  };

  const handleGoBack = () => {
    dispatch(resetToToday());
  };

  const handleMouseEnter = () => {
    setIsPopupOpen(true);
  };

  const handleMouseLeave = () => {
    return;
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  useLayoutEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 1280);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (userAzureId) {
      dispatch(fetchEmployeeDetails(userAzureId));
    }
  }, [dispatch, userAzureId]);

  useEffect(() => {
    startConnection();
  
    onMessageReceived("ReceiveNotification", (senderEmail, message) => {
      console.log("📥 New message from:", senderEmail);
      console.log("💬 Message content:", message);
      // You can also show a toast, alert, etc.
    });
  
    return () => stopConnection();
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 bg-white z-50 flex items-center justify-between border-b 
        w-full h-16 gap-2 ${isMobileView ? "p-2" : "px-2"}`}
      >
        <div className="flex gap-3">
          <NavLink to="/calendar" className="flex items-center gap-1 shrink-0">
            <ICONS.LOGO className="w-12 h-12" />
            <ICONS.LOGOLABEL className="hidden sm:block w-24 h-10 mt-1" />
          </NavLink>
          {!isMobileView && (
            <div className="flex flex-col">
              <div className="text-sm text-black font-normal">Today</div>
              <div className="font-semibold ">
                <span className="text-lg">{`${weekday}, ${day}`} </span>
                <span
                  className="font-normal text-sm 
                  text-primary-moSgrey"
                >{`${month} ${year}`}</span>
              </div>
            </div>
          )}
          {isMobileView && (
            <div className="flex flex-col justify-start">
              <div className="text-sm text-black font-normal">Today</div>
              <div className="font-semibold flex items-center gap-1">
                <span className="text-nowrap">{`${weekdayForMobile}, ${day}`}</span>
                <span className="font-normal text-sm text-primary-moSgrey whitespace-nowrap">
                  {`${month} ${year}`}
                </span>
              </div>
            </div>
          )}
        </div>
        {!isMobileView && (
          <div
            className={`flex flex-col items-center text-primary-moSblue 
            gap-2 cursor-pointer whitespace-nowrap 
         ${
           pathname === "/calendar" &&
           !isMobileView &&
           activeTab === "daily" &&
           new Date(selectedDate).toDateString() !== new Date().toDateString()
             ? "visible"
             : "invisible"
         }`}
            onClick={handleGoBack}
          >
            <ICONS.GOBACK className="w-3 h-3" />
            <p className="text-sm">Go Back to Today</p>
          </div>
        )}

        {!isMobileView && (
          <div className="flex justify-center">
            <HeaderTab />
          </div>
        )}
        <div className="flex gap-3 items-center">
          <div className="flex gap-3 items-center">
            {!isMobileView && (
              <div className="flex justify-center items-center">
                <div
                  className={pathname === "/calendar" ? "visible" : "invisible"}
                >
                  <CalendarTabs />
                </div>
              </div>
            )}
          </div>
          {!isMobileView && (
            <CustomButton
              label={isAdminPath ? "Add User" : "Create Event"}
              btnWidth="w-full"
              handleClick={isAdminPath ? handleAddUser : handleCreateEvent}
              icon={PlusIcon}
              bgClr="bg-primary-moYellow"
              txtClr="text-black"
              fontWeight="font-medium"
              textSize="text-[1rem]"
            />
          )}
          <div
            onClick={handleMouseEnter}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="relative">
              <div
                className="w-10 h-10 rounded-full overflow-hidden cursor-pointer"
                onClick={handleMouseEnter}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                {empData?.imageUrl ? (
                  <img
                    src={empData.imageUrl}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center 
                  text-white bg-black rounded-full"
                  >
                    {userName && getInitials(userName)}
                  </div>
                )}
              </div>
              <div
                className="absolute bottom-0 right-0 w-3 h-3 bg-primary-moSgreen 
              rounded-full border-2 border-white"
              ></div>
              {isPopupOpen && (
                <Profile
                  setIsPopupOpen={handleClosePopup}
                  parsedTokenData={parsedTokenData}
                />
              )}
            </div>
          </div>
        </div>
        {isMobileView && isHover && (
          <Profile
            setIsPopupOpen={handleClosePopup}
            parsedTokenData={parsedTokenData}
          />
        )}
        {isMobileView && (
          <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50">
            <HeaderTab />
          </div>
        )}
        {isMobileView && (
          <div className="fixed bottom-16 mb-3 right-5 z-50">
            <CustomButton
              icon={isAdminPath ? ICONS.ADMIN : PlusIcon}
              btnWidth="w-12"
              btnHeight="h-12"
              handleClick={isAdminPath ? handleAddUser : handleCreateEvent}
              bgClr="bg-primary-moYellow"
              txtClr="text-black"
              fontWeight="font-medium"
            />
          </div>
        )}
        {isNotificationPanelOpen && (
          <Notification
            setIsNotificationPanelOpen={setIsNotificationPanelOpen}
          />
        )}
        <button
          type="button"
          className="relative rounded-full border border-gray-300 p-1 hover:text-black"
          onClick={() => setIsNotificationPanelOpen(!isNotificationPanelOpen)}
        >
          <ICONS.BELL />
        </button>
      </header>
    </>
  );
};

export default Header;
