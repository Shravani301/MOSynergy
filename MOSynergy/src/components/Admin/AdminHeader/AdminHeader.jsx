import React, { useState } from "react";
import { Search } from "lucide-react";
import CalendarButton from "../../Explore/ExploreCalendar/CalendarButton";
import { getDateAfter31Days } from "../../../utils/DateAndTime";
import CustomButton from "../../custom/CustomButton";
import { FaCaretDown, FaCaretUp } from "react-icons/fa";

const AdminHeader = () => {
  const [activeTab, setActiveTab] = useState("admin");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("Descending");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(getDateAfter31Days(today));

  const tabs = [
    { id: "admin", label: "Admin" },
    { id: "logs", label: "Logs" },
  ];

  return (
    <div className="bg-primary-moFilterHeader pt-20 px-4 md:px-6 py-4 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-wrap w-full md:w-auto">
          <div className="flex h-11 p-1 bg-white rounded-md border border-gray-300">
            {tabs.map(({ id, label }) => (
              <CustomButton
                key={id}
                handleClick={() => setActiveTab(id)}
                label={label}
                btnWidth="w-full sm:w-[6rem]"
                btnHeight="h-9"
                btnBorderRadius="rounded-md"
                bgClr={activeTab === id ? "bg-black" : "bg-white"}
                txtClr={activeTab === id ? "text-white" : "text-black"}
                fontWeight="font-bold"
                textSize="text-sm"
              />
            ))}
          </div>

          {activeTab === "admin" ? (
            <div className="flex items-center gap-4 flex-wrap text-white font-semibold text-sm">
              {["all", "active", "inactive"].map((filter) => (
                <div
                  key={filter}
                  className={`relative pb-1 cursor-pointer ${
                    selectedFilter === filter
                      ? "text-white border-b-2 border-yellow-500"
                      : "text-primary-moSlightPurple opacity-80"
                  }`}
                  onClick={() => setSelectedFilter(filter)}
                >
                  {filter === "all"
                    ? "All (1200)"
                    : filter === "active"
                      ? "Active (600)"
                      : "Inactive (700)"}
                </div>
              ))}
            </div>
          ) : (
            <CalendarButton
              fromDate={fromDate}
              toDate={toDate}
              setFromDate={setFromDate}
              setToDate={setToDate}
            />
          )}
        </div>

        <div className="w-full md:w-64">
          {activeTab === "admin" ? (
            <div className="relative w-full group">
              <label
                htmlFor="searchInput"
                className="absolute -top-2 left-3 bg-primary-moFilterHeader px-1 text-xs font-medium text-primary-moFilterBorder group-focus-within:text-yellow-500"
              >
                Search
              </label>
              <input
                type="text"
                id="searchInput"
                placeholder="Search Name"
                className="p-2 rounded-md text-sm font-semibold w-full bg-primary-moFilterHeader placeholder-white border border-gray-400 text-white focus:border-yellow-500 outline-none"
              />
              <Search className="absolute right-3 top-2 text-white" size={18} />
            </div>
          ) : (
            <div className="relative w-full border border-gray-400 rounded-lg px-3 py-1 text-white focus-within:border-yellow-500 group">
              <label
                htmlFor="sortToggle"
                className="absolute -top-2 left-3 bg-primary-moFilterHeader px-1 text-xs font-medium text-primary-moFilterBorder group-focus-within:text-yellow-500"
              >
                Sort by Time
              </label>

              <div className="flex items-center justify-between h-full">
                <span className="text-sm font-semibold">{sortOrder}</span>

                <div className="flex flex-col items-center gap-[0.1rem]">
                  <button
                    onClick={() => setSortOrder("Ascending")}
                    className={`focus:outline-none rounded-sm ${
                      sortOrder === "Ascending" ? "" : "text-white opacity-40"
                    }`}
                  >
                    <FaCaretUp size={14} />
                  </button>
                  <button
                    onClick={() => setSortOrder("Descending")}
                    className={`focus:outline-none rounded-sm ${
                      sortOrder === "Descending" ? "" : "text-white opacity-40"
                    }`}
                  >
                    <FaCaretDown size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;
