import React from "react";

const NotFound = ({ icon, label, message }) => {
  return (
    <div className="flex p-4 flex-col items-center justify-center min-h-full">
      {icon}
      <p className="font-semibold p-2">{label}</p>
      <p className="text-gray-500 font-light p-2">{message}</p>
    </div>
  );
};

export default NotFound;