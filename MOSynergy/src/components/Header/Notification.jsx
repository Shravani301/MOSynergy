import React, { useRef, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import NotFound from "../custom/NotFound/NotFound";
import { ICONS } from "../../constants/icons";
import { CheckIcon } from "@heroicons/react/24/solid";

const Notification = ({ setIsNotificationPanelOpen }) => {
  const popupRef = useRef(null);

  const [activeTab, setActiveTab] = useState("Requests");
  const allNotifications = [];
  const requestNotifications = [
    {
      id: 1,
      time: "3:30 pm, 27 Wednesday, November 2024",
      message: "Rohit Re-initiated",
      linkText: "Request",
      details:
        "to join your synergy event for Business meet with Zomato Founder Deepindar Goyal",
    },
  ];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div
      ref={popupRef}
      className="absolute right-0 w-96 h-[calc(100vh-4rem)] bg-white shadow-lg rounded-lg p-4 border border-gray-200 z-40 overflow-y-auto"
    >
      <button
        className="absolute top-2 right-2 text-gray-400 hover:text-black"
        onClick={() => setIsNotificationPanelOpen(false)}
        aria-label="Close"
      >
        <XMarkIcon className="w-6 h-6" />
      </button>

      <div className="mb-4">
        <p className="font-semibold text-gray-900 text-lg">Notifications</p>
      </div>

      <div className="flex justify-between items-center mb-4 border-b border-gray-300">
        <div className="flex gap-8">
          <button
            className={`relative text-sm font-medium pb-2 flex items-center ${
              activeTab === "All"
                ? "text-black border-b-2 border-black"
                : "text-gray-400"
            }`}
            onClick={() => handleTabChange("All")}
          >
            All
            <span className="absolute ml-6 h-4 w-4 text-xs text-white bg-black rounded-full">
              {allNotifications.length}
            </span>
          </button>
          <button
            className={`relative text-sm font-medium pb-2 flex items-center ${
              activeTab === "Requests"
                ? "text-black border-b-2 border-black"
                : "text-gray-400"
            }`}
            onClick={() => handleTabChange("Requests")}
          >
            Requests
            <span className="absolute m-[4rem] h-4 w-4 text-xs text-white bg-black rounded-full">
              {requestNotifications.length}
            </span>
          </button>
        </div>
        <button className="flex items-center text-sm text-black-500 hover:underline">
          <CheckIcon className="h-4 w-4 mr-2" />
          Mark all as read
        </button>
      </div>
      <div className="space-y-4">
        {activeTab === "Requests" && requestNotifications.length > 0 ? (
          requestNotifications.map((notification) => (
            <div
              key={notification.id}
              className="p-3 bg-gray-100 border border-gray-200 rounded-lg"
            >
              <p className="text-sm text-gray-600 mb-1">{notification.time}</p>
              <p className="text-sm text-gray-800 font-semibold">
                {notification.message}{" "}
                <span className="text-blue-600 cursor-pointer hover:underline">
                  {notification.linkText}
                </span>{" "}
                {notification.details}
              </p>
            </div>
          ))
        ) : activeTab === "All" && allNotifications.length > 0 ? (
          allNotifications.map((notification, index) => (
            <div
              key={index}
              className="p-3 bg-gray-100 border border-gray-200 rounded-lg"
            >
              <p className="text-sm text-gray-800">{notification}</p>
            </div>
          ))
        ) : (
          <NotFound
            icon={<ICONS.NONOTIFICATION />}
            label="You don't have any new notification yet!"
          />
        )}
      </div>
    </div>
  );
};

export default Notification;
