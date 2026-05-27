import React from "react";
import { ICONS } from "../../constants/icons";

const UserInfoDetails = ({
  email,
  department,
  workPhone,
  mobile,
  company,
  location,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4 w-full h-full px-4 py-4">
      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFOEMAIL />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Email
          </label>
          <span className="text-left text-sm break-all">{email}</span>
        </div>
      </div>

      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFODEPARTMENT />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Department
          </label>
          <span className="text-left text-sm">{department}</span>
        </div>
      </div>

      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFOMOBILE />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Work Phone
          </label>
          <span className="text-left text-sm">{workPhone}</span>
        </div>
      </div>

      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFOMOBILE />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Mobile
          </label>
          <span className="text-left text-sm">{mobile}</span>
        </div>
      </div>

      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFOCOMPANY />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Company
          </label>
          <span className="text-left text-sm">{company}</span>
        </div>
      </div>

      <div className="flex items-start space-x-2">
        <div className="h-6 w-6 mt-2 flex items-center justify-center">
          <ICONS.USERINFOLOCATION />
        </div>
        <div className="flex flex-col justify-center w-full">
          <label className="text-left text-sm text-primary-moSgrey font-medium">
            Location
          </label>
          <span className="text-left text-sm">{location}</span>
        </div>
      </div>
    </div>
  );
};

export default UserInfoDetails;
