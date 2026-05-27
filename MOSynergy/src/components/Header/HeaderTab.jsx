import React from "react";
import { NavLink } from "react-router-dom";
import { ICONS } from "../../constants/icons";
import { useDispatch } from "react-redux";
import { setActiveHeaderTab } from "../../redux/slices/HeaderTabSlice";
import { resetEventCreationTime } from "../../redux/slices/EventCreationSlice";

const HeaderTab = () => {
  const dispatch = useDispatch();

  const tabs = [
    {
      navTab: "calendar",
      label: "Calendar",
      Icon: ICONS.CALENDAR,
      path: "/calendar",
    },
    {
      navTab: "explore",
      label: "Explore",
      Icon: ICONS.SYNERGY,
      path: "/explore",
    },
    {
      navTab: "dashboard",
      label: "Dashboard",
      Icon: ICONS.DASHBOARD,
      path: "/dashboard",
    },
  ];

  const handleTabClick = (navTab) => {
    dispatch(setActiveHeaderTab(navTab));
    dispatch(resetEventCreationTime())
  };

  return (
    <div className="relative flex justify-center w-full max-w-full overflow-hidden">
      {tabs.map(({ navTab, label, Icon, path }) => (
        <NavLink
          key={navTab}
          to={path}
          onClick={() => handleTabClick(navTab)}
          className={({ isActive }) =>
            `relative cursor-pointer flex sm:flex-row items-center justify-center   sm:px-4 py-3 w-full sm:w-auto px-4 py-4.25rem sm:py-5 ${
              isActive ? "text-primary-moSpurple" : "text-black"
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute inset-0 bg-primary-moSpurple/10"></span>
              )}
              <div className="relative z-10 flex flex-col sm:flex-row items-center sm:gap-2 text-center">
                <Icon
                  className={`w-5 h-5  ${
                    isActive ? "fill-primary-moSpurple" : "fill-gray-500"
                  }`}
                />
                <span className="font-medium">{label}</span>
              </div>
              {isActive && (
                <span className="absolute bottom-0 left-0 w-full h-[0.2rem] bg-primary-moSpurple"></span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
};

export default HeaderTab;
