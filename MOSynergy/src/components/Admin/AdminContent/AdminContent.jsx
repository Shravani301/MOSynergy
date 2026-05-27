import React, { useState } from "react";
import CustomButton from "../../custom/CustomButton";

const AdminContent = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 2,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 3,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 4,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 5,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 6,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 7,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 8,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 9,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 10,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 11,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 12,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 13,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 14,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 15,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 16,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 17,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 18,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 19,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 20,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 21,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 22,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 23,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 24,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 25,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 26,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 27,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 28,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 29,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 30,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 31,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 32,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 33,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 34,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 35,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 36,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 37,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 38,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 39,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 40,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 41,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 42,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 43,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 44,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 45,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 46,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 47,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 48,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },

    {
      id: 49,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 50,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 51,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 52,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 53,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 54,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
    {
      id: 55,
      name: "Raghava Shivalingegowda",
      designation: "Senior Group Vice President",
      profile: "Head-Digital- Products",
      email: "raghava@motilaloswala.com",
      status: true,
    },
    {
      id: 56,
      name: "Motilal Oswal",
      designation: "Managing director & CEO",
      profile: "Managing director & CEO",
      email: "mo@motilaloswala.com",
      status: true,
    },
  ]);

  const toggle = [
    { id: "active", label: "Active" },
    { id: "inactive", label: "Inactive" },
  ];

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  const totalPages = Math.ceil(users.length / itemsPerPage);
  const displayedUsers = users.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleStatusChange = (userId, newStatus) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, status: newStatus } : user
      )
    );
  };

  return (
    <div>
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full border bg-white shadow rounded-lg">
          <thead className="bg-primary-moSlightGrey">
            <tr className="text-left text-black font-normal">
              <th className="p-3 font-normal">Name</th>
              <th className="p-3 font-normal">Designation</th>
              <th className="p-3 font-normal">Profile</th>
              <th className="p-3 font-normal">Email ID</th>
              <th className="p-3 font-normal">Status</th>
            </tr>
          </thead>

          <tbody>
            {displayedUsers.map((user, index) => (
              <tr
                key={index}
                className="border-b hover:bg-primary-moChatBorder"
              >
                <td className="p-3 w-1/5">
                  <div className="flex items-center gap-2">
                    <img
                      src={`https://i.pravatar.cc/40?img=${index + 1}`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="font-semibold">{user.name}</span>
                  </div>
                </td>
                <td className="p-3 w-1/5">{user.designation}</td>
                <td className="p-3 w-1/5">{user.profile}</td>
                <td className="p-3 w-1/5">{user.email}</td>
                <td className="p-3 w-1/5">
                  <div
                    className="flex h-11 p-1 bg-white items-center justify-center 
                    rounded-md border border-gray-300 overflow-hidden"
                  >
                    {toggle.map(({ id, label }) => (
                      <CustomButton
                        key={id}
                        handleClick={() =>
                          handleStatusChange(user.id, id === "active")
                        }
                        label={label}
                        btnWidth="w-full"
                        btnHeight="h-9"
                        btnBorderRadius="rounded-md"
                        bgClr={
                          user.status && id === "active"
                            ? "bg-primary-moSDarkGreen"
                            : !user.status && id === "inactive"
                              ? "bg-primary-moDarkRed"
                              : "bg-white"
                        }
                        txtClr={
                          (user.status && id === "active") ||
                          (!user.status && id === "inactive")
                            ? "text-white"
                            : "text-black"
                        }
                        fontWeight={
                          (user.status && id === "active") ||
                          (!user.status && id === "inactive")
                            ? "font-bold"
                            : "font-medium"
                        }
                        textSize="text-sm"
                      />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden p-4 w-10/12 mx-auto flex flex-col gap-4">
        {displayedUsers.map((user, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-lg p-4 
            flex flex-col space-y-3 border"
          >
            <div className="flex items-center space-x-3">
              <img
                src={`https://i.pravatar.cc/40?img=${index + 1}`}
                alt={user.name}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <h2 className="text-lg font-semibold">{user.name}</h2>
                <p className="text-gray-600">{user.designation}</p>
              </div>
            </div>
            <p className="text-gray-500">
              <strong>Profile:</strong> {user.profile}
            </p>
            <p className="text-gray-500">
              <strong>Email:</strong> {user.email}
            </p>
            <div className="flex gap-2">
              <div
                className="flex h-11 p-1 bg-white items-center justify-center 
          rounded-md border border-gray-300 overflow-hidden w-full"
              >
                {toggle.map(({ id, label }) => (
                  <CustomButton
                    key={id}
                    handleClick={() =>
                      handleStatusChange(user.id, id === "active")
                    }
                    label={label}
                    btnWidth="w-full"
                    btnHeight="h-9"
                    btnBorderRadius="rounded-md"
                    bgClr={
                      user.status && id === "active"
                        ? "bg-primary-moSDarkGreen"
                        : !user.status && id === "inactive"
                          ? "bg-primary-moDarkRed"
                          : "bg-white"
                    }
                    txtClr={
                      (user.status && id === "active") ||
                      (!user.status && id === "inactive")
                        ? "text-white"
                        : "text-black"
                    }
                    fontWeight={
                      (user.status && id === "active") ||
                      (!user.status && id === "inactive")
                        ? "font-bold"
                        : "font-medium"
                    }
                    textSize="text-sm"
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center gap-2 mt-4">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          className={`px-4 py-2 border rounded-md ${
            currentPage === 1 ? "bg-gray-200 text-gray-500" : "bg-white"
          }`}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentPage(index + 1)}
            className={`px-3 py-2 border rounded-md ${
              currentPage === index + 1 ? "bg-black text-white" : "bg-white"
            }`}
          >
            {index + 1}
          </button>
        ))}

        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          className={`px-4 py-2 border rounded-md ${
            currentPage === totalPages
              ? "bg-gray-200 text-gray-500"
              : "bg-white"
          }`}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminContent;
