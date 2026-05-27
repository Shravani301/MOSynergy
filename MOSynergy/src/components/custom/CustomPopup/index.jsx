import React from "react";
import PropTypes from "prop-types";
import { ICONS } from "../../../constants/icons";

const CustomPopup = ({
  isOpen,
  onClose,
  title = "",
  children,
  actions = [],
  height = "auto",
  width = "auto",
  borderRadius = "8px",
  textSize = "text-lg",
  top,
  left,
  transform,
  opacity = "bg-opacity-0",
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black ${opacity}`}
      style={{
        top,
        left,
        transform,
      }}
    >
      <div
        className={`bg-white shadow-lg rounded-lg p-4`}
        style={{
          height,
          width,
          borderRadius,
        }}
      >
        <div className="flex justify-between items-center">
          <h2 className={`font-semibold ${textSize}`}>{title ? title : ""}</h2>
          <button
            className="w-6 h-6 flex items-center justify-center text-black
             border border-primary-mogrey rounded-full"
            onClick={onClose}
          >
            <ICONS.CLOSE className="w-6 h-6" />
          </button>
        </div>

        <div className="text-gray-700">{children}</div>

        {actions.length > 0 && (
          <div className="flex justify-end space-x-2">
            {actions.map((action, index) => (
              <button
                key={index}
                className={`px-4 py-2 rounded-md ${action.className}`}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

CustomPopup.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node,
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      className: PropTypes.string,
      onClick: PropTypes.func,
    })
  ),
  height: PropTypes.string,
  width: PropTypes.string,
  borderRadius: PropTypes.string,
  textSize: PropTypes.string,
  top: PropTypes.string,
  left: PropTypes.string,
  transform: PropTypes.string,
};

export default CustomPopup;
