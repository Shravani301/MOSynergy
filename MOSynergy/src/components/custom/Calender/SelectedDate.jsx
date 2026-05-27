import React from 'react';

const SelectedDate = ({ selectedStartDate, selectedEndDate }) => {
  return (
    <div className="mt-4 text-center text-lg">
      {selectedStartDate && selectedStartDate.toDateString()} - 
      {selectedEndDate && selectedEndDate.toDateString()}
    </div>
  );
};

export default SelectedDate;
