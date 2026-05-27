import React from "react";
import Filter from "../Filter";
import {
  Department,
  ModeOfMeeting,
  DesignationOfClient,
  Priority,
  Category,
} from "../../../constants/sample";
import {
  AdjustmentsHorizontalIcon,
  ArrowUturnLeftIcon,
} from "@heroicons/react/24/outline";

const FilterGroup = () => {
  return (
    <div className="text-sm">
      <div className="flex font-medium items-center justify-between mt-4 text-sm">
        <div className="flex items-center space-x-2 ">
          <AdjustmentsHorizontalIcon className="w-4 h-4" />
          <span className="divide-x-[3px]">Filter By</span>
        </div>
        <div className="flex items-center space-x-2">
          <ArrowUturnLeftIcon className="w-4 h-4" />
          <span>Reset</span>
        </div>
      </div>
      <hr className="my-4 border-gray-300" />
      {/* Department Filter */}
      <div className="mb-4 mt-4 ">
        <span className="mb-2">DEPARTMENT</span>
        {Department.map((dept, index) => (
          <div key={index} className="m-2">
            <Filter filterName={dept.label} isChecked={dept.selected} />
          </div>
        ))}
      </div>
      <hr className="my-4 border-gray-300" />
      {/* Mode of meeting */}

      <div className="mb-4 mt-4">
        <span className="mb-2"> MODE OF MEETING</span>
        {ModeOfMeeting.map((meetingMode, index) => (
          <div key={index} className="m-2">
            <Filter
              filterName={meetingMode.label}
              isChecked={meetingMode.selected}
            />
          </div>
        ))}
      </div>
      <hr className="my-4 border-gray-300" />
      {/* Designation of client */}
      <div className="mb-4 mt-4">
        <span className="mb-2">DESIGNATION OF CLIENT</span>
        {DesignationOfClient.map((designation, index) => (
          <div key={index} className="m-2">
            <Filter
              filterName={designation.label}
              isChecked={designation.selected}
            />
          </div>
        ))}
      </div>
      <hr className="my-4 border-gray-300" />
      {/* Priority */}
      <div className="mb-4 mt-4 ">
        <span className="mb-2">PRIORITY</span>
        {Priority.map((priority, index) => (
          <div key={index} className="m-2">
            <Filter
              mainColor={priority.color}
              filterName={priority.label}
              isChecked={priority.selected}
              secondaryColor={priority.secondaryColor}
            />
          </div>
        ))}
      </div>
      <hr className="my-4 border-gray-300" />
      {/* Category tag */}
      <div className="mb-4 mt-4 ">
        <span className="mb-2 ">CATEGORY TAGS</span>
        {Category.map((category, index) => (
          <div key={index} className="m-2">
            <Filter
              mainColor={category.color}
              filterName={category.label}
              isChecked={category.selected}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterGroup;
