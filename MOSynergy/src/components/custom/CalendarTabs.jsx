import React, { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "react-router-dom"; 
import CustomButton from "./CustomButton";
import { setActiveTab } from "../../redux/slices/Tabslice";

const CalendarTabs = () => {
  const dispatch = useDispatch();
  const activeTab = useSelector((state) => state.calendarTabs.activeTab);
  const location = useLocation();
  const initialRender = useRef(true); 

  const tabs = [
    { id: "daily", label: "Daily" },
    { id: "weekly", label: "Weekly" },
  ];


  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return;
    }
    dispatch(setActiveTab("daily"));
  }, [location.pathname, dispatch]); 

  const handleTabClick = (id) => {
    if (activeTab !== id) {
      dispatch(setActiveTab(id));
    }
  };

  return (
    <div>
      <div
        className="flex w-full sm:w-auto h-11 p-1 bg-primary-moSlightGrey 
        items-center justify-center rounded-md overflow-hidden 
        border border-primary-mogrey"
      >
        {tabs.map(({ id, label }) => (
          <CustomButton
            key={id}
            handleClick={() => handleTabClick(id)}
            label={label}
            btnWidth="w-1/3 sm:w-[6rem]"
            btnHeight="h-8"
            btnBorderRadius="rounded-lg"
            bgClr={activeTab === id ? "bg-black" : "bg-primary-moSlightGrey"}
            txtClr={activeTab === id ? "text-white" : "text-black"}
            fontWeight="font-semibold"
            textSize="text-sm"
          />
        ))}
      </div>
    </div>
  );
};

export default CalendarTabs;
