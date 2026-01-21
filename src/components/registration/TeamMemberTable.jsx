import { useState } from "react";
import useRegistrationStore from "../../store/registrationStore";

const TeamMemberTable = () => {
  const { teamMembers, updateTeamMember, removeTeamMember } =
    useRegistrationStore();
  const [editingCell, setEditingCell] = useState(null);

  const columns = [
    { key: "fullName", label: "Full Name", width: "w-40" },
    { key: "email", label: "Email", width: "w-48" },
    { key: "phone", label: "Phone", width: "w-32" },
    { key: "whatsapp", label: "WhatsApp", width: "w-32" },
    { key: "gender", label: "Gender", width: "w-24" },
    { key: "department", label: "Department", width: "w-32" },
    { key: "studentId", label: "Student ID", width: "w-28" },
  ];

  const handleCellClick = (rowIndex, columnKey) => {
    setEditingCell({ row: rowIndex, column: columnKey });
  };

  const handleCellChange = (rowIndex, columnKey, value) => {
    updateTeamMember(rowIndex, columnKey, value);
  };

  const handleCellBlur = () => {
    setEditingCell(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      setEditingCell(null);
    }
  };

  const renderCell = (member, rowIndex, column) => {
    const isEditing =
      editingCell?.row === rowIndex && editingCell?.column === column.key;
    const value = member[column.key] || "";

    if (isEditing) {
      if (column.key === "gender") {
        return (
          <select
            value={value}
            onChange={(e) =>
              handleCellChange(rowIndex, column.key, e.target.value)
            }
            onBlur={handleCellBlur}
            autoFocus
            className="w-full px-2 py-1 bg-white border border-light-brown rounded focus:outline-none focus:ring-2 focus:ring-light-brown/50 font-paragraph text-sm"
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        );
      }

      return (
        <input
          type={column.key === "email" ? "email" : "text"}
          value={value}
          onChange={(e) =>
            handleCellChange(rowIndex, column.key, e.target.value)
          }
          onBlur={handleCellBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 bg-white border border-light-brown rounded focus:outline-none focus:ring-2 focus:ring-light-brown/50 font-paragraph text-sm"
        />
      );
    }

    const isMissing =
      ["fullName", "email", "whatsapp"].includes(column.key) && !value;

    return (
      <div
        onClick={() => handleCellClick(rowIndex, column.key)}
        className={`
          px-2 py-1 cursor-pointer rounded hover:bg-light-brown/10 transition-colors
          font-paragraph text-sm truncate
          ${isMissing ? "bg-red/10 text-red/50 italic" : "text-dark-brown"}
        `}
        title={value || "Click to edit"}
      >
        {value || (isMissing ? "Required" : "—")}
      </div>
    );
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-dark-brown/10">
      <table className="w-full min-w-[900px]">
        {/* Header */}
        <thead>
          <tr className="bg-dark-brown/5">
            <th className="w-12 px-3 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase tracking-wider">
              #
            </th>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`${column.width} px-3 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase tracking-wider`}
              >
                {column.label}
                {["fullName", "email", "whatsapp"].includes(column.key) && (
                  <span className="text-red ml-1">*</span>
                )}
              </th>
            ))}
            <th className="w-16 px-3 py-3 text-center text-xs font-bold text-dark-brown/50 uppercase tracking-wider">
              Action
            </th>
          </tr>
        </thead>

        {/* Body */}
        <tbody className="divide-y divide-dark-brown/5">
          {teamMembers.map((member, rowIndex) => (
            <tr
              key={member.id || rowIndex}
              className="hover:bg-light-brown/5 transition-colors"
            >
              {/* Row Number */}
              <td className="px-3 py-2 text-sm font-bold text-dark-brown/30">
                {rowIndex + 1}
              </td>

              {/* Data Cells */}
              {columns.map((column) => (
                <td key={column.key} className="px-3 py-2">
                  {renderCell(member, rowIndex, column)}
                </td>
              ))}

              {/* Delete Button */}
              <td className="px-3 py-2 text-center">
                <button
                  onClick={() => removeTeamMember(rowIndex)}
                  className="w-8 h-8 rounded-full bg-red/10 text-red hover:bg-red/20 flex items-center justify-center transition-colors mx-auto"
                  title="Remove member"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Empty State */}
      {teamMembers.length === 0 && (
        <div className="py-12 text-center">
          <p className="font-paragraph text-dark-brown/40">
            No team members added yet
          </p>
        </div>
      )}
    </div>
  );
};

export default TeamMemberTable;
