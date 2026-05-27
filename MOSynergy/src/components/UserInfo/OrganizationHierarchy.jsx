import React from "react";
import { ICONS } from "../../constants/icons";
import { getInitials } from "../../utils/StringConvertor";

const OrganizationHierarchy = ({ hierarchy }) => {
  const renderHierarchy = (node, level = 0) => (
    <div key={node.id}>
      <div
        className="flex items-center gap-4 border-b border-primary-mogrey py-2 w-full"
        style={{
          marginLeft: `${level * 20}px`,
        }}
      >
        {level > 0 && (
          <span className="text-gray-500 text-sm">
            <ICONS.ARROWUP />
          </span>
        )}
        <div
          className="bg-gray-700 text-white text-xs rounded-full w-8 h-8 
          flex items-center justify-center"
        >
          {node.fullName && getInitials(node.fullName)}
        </div>
        <div>
          <h4 className="text-sm font-medium">{node.fullName}</h4>
          <p className="text-xs text-gray-500">{node.designation}</p>
        </div>
      </div>
      {node.children.length > 0 && (
        <div className="ml-5">
          {node.children.map((child) => renderHierarchy(child, level + 1))}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative">
      <div className="max-h-[400px] overflow-x-auto overflow-y-hidden pb-[35rem]">
        <div>
          {hierarchy && hierarchy.length > 0 ? (
            hierarchy.map((node) => renderHierarchy(node))
          ) : (
            <p className="text-center text-gray-500">
              No hierarchy data available
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationHierarchy;
