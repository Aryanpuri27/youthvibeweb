import * as XLSX from "xlsx";

// Expected column headers (case-insensitive matching)
const EXPECTED_HEADERS = {
  fullName: ["full name", "name", "fullname", "member name"],
  email: ["email", "email address", "e-mail"],
  phone: ["phone", "phone number", "mobile", "contact"],
  whatsapp: ["whatsapp", "whatsapp number", "whatsapp no"],
  gender: ["gender", "sex"],
  department: ["department", "dept", "branch"],
  studentId: [
    "student id",
    "studentid",
    "roll number",
    "roll no",
    "enrollment",
  ],
  isLeader: ["is leader", "leader", "isleader", "team leader", "captain"],
};

/**
 * Normalize header name for matching
 */
function normalizeHeader(header) {
  return String(header).toLowerCase().trim();
}

/**
 * Find matching column index for expected field
 */
function findColumnIndex(headers, expectedNames) {
  const normalizedHeaders = headers.map(normalizeHeader);

  for (const name of expectedNames) {
    const index = normalizedHeaders.indexOf(name.toLowerCase());
    if (index !== -1) return index;
  }

  return -1;
}

/**
 * Parse Excel file and extract team members
 */
export async function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to JSON with headers
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length < 2) {
          reject(
            new Error(
              "Excel file must have at least a header row and one data row"
            )
          );
          return;
        }

        // Get headers from first row
        const headers = jsonData[0];

        // Map column indices
        const columnMap = {
          fullName: findColumnIndex(headers, EXPECTED_HEADERS.fullName),
          email: findColumnIndex(headers, EXPECTED_HEADERS.email),
          phone: findColumnIndex(headers, EXPECTED_HEADERS.phone),
          whatsapp: findColumnIndex(headers, EXPECTED_HEADERS.whatsapp),
          gender: findColumnIndex(headers, EXPECTED_HEADERS.gender),
          department: findColumnIndex(headers, EXPECTED_HEADERS.department),
          studentId: findColumnIndex(headers, EXPECTED_HEADERS.studentId),
          isLeader: findColumnIndex(headers, EXPECTED_HEADERS.isLeader),
        };

        // Validate required columns
        const missingColumns = [];
        if (columnMap.fullName === -1) missingColumns.push("Full Name");
        if (columnMap.email === -1) missingColumns.push("Email");
        if (columnMap.phone === -1) missingColumns.push("Phone");
        if (columnMap.whatsapp === -1) missingColumns.push("WhatsApp");

        if (missingColumns.length > 0) {
          reject(
            new Error(`Missing required columns: ${missingColumns.join(", ")}`)
          );
          return;
        }

        // Parse data rows
        const members = [];
        const errors = [];

        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];

          // Skip empty rows
          if (!row || row.every((cell) => !cell)) continue;

          const member = {
            id: Date.now() + i,
            fullName: row[columnMap.fullName]
              ? String(row[columnMap.fullName]).trim()
              : "",
            email: row[columnMap.email]
              ? String(row[columnMap.email]).trim().toLowerCase()
              : "",
            phone: row[columnMap.phone]
              ? String(row[columnMap.phone]).trim()
              : "",
            whatsapp: row[columnMap.whatsapp]
              ? String(row[columnMap.whatsapp]).trim()
              : "",
            gender:
              columnMap.gender !== -1 && row[columnMap.gender]
                ? String(row[columnMap.gender]).trim()
                : "",
            department:
              columnMap.department !== -1 && row[columnMap.department]
                ? String(row[columnMap.department]).trim()
                : "",
            studentId:
              columnMap.studentId !== -1 && row[columnMap.studentId]
                ? String(row[columnMap.studentId]).trim()
                : "",
            isLeader:
              columnMap.isLeader !== -1 && row[columnMap.isLeader]
                ? ["yes", "true", "1", "y", "leader"].includes(
                    String(row[columnMap.isLeader]).trim().toLowerCase()
                  )
                : false,
          };

          // Validate row
          const rowErrors = validateMember(member, i + 1);
          if (rowErrors.length > 0) {
            errors.push(...rowErrors);
          }

          members.push(member);
        }

        // Check row limits
        if (members.length < 2) {
          reject(new Error("Minimum 2 team members required"));
          return;
        }

        if (members.length > 40) {
          reject(new Error("Maximum 40 team members allowed"));
          return;
        }

        // Check for duplicates
        const duplicateErrors = checkDuplicates(members);
        errors.push(...duplicateErrors);

        resolve({
          members,
          errors,
          totalRows: members.length,
          hasErrors: errors.length > 0,
        });
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error.message}`));
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read Excel file"));
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Validate a single member
 */
function validateMember(member, rowNum) {
  const errors = [];

  if (!member.fullName) {
    errors.push(`Row ${rowNum}: Full name is required`);
  }

  if (!member.email) {
    errors.push(`Row ${rowNum}: Email is required`);
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email)) {
    errors.push(`Row ${rowNum}: Invalid email format`);
  }

  if (!member.phone) {
    errors.push(`Row ${rowNum}: Phone number is required`);
  }

  if (!member.whatsapp) {
    errors.push(`Row ${rowNum}: WhatsApp number is required`);
  } else if (!/^\+?[\d\s-]{10,15}$/.test(member.whatsapp.replace(/\s/g, ""))) {
    errors.push(`Row ${rowNum}: Invalid WhatsApp number format`);
  }

  return errors;
}

/**
 * Check for duplicate emails and WhatsApp numbers
 */
function checkDuplicates(members) {
  const errors = [];
  const emails = new Map();
  const whatsappNumbers = new Map();

  members.forEach((member, index) => {
    const rowNum = index + 2; // +2 because of header row and 0-indexing

    if (member.email) {
      if (emails.has(member.email)) {
        errors.push(
          `Row ${rowNum}: Duplicate email (same as row ${emails.get(
            member.email
          )})`
        );
      } else {
        emails.set(member.email, rowNum);
      }
    }

    if (member.whatsapp) {
      const normalizedWhatsapp = member.whatsapp.replace(/[\s-]/g, "");
      if (whatsappNumbers.has(normalizedWhatsapp)) {
        errors.push(
          `Row ${rowNum}: Duplicate WhatsApp number (same as row ${whatsappNumbers.get(
            normalizedWhatsapp
          )})`
        );
      } else {
        whatsappNumbers.set(normalizedWhatsapp, rowNum);
      }
    }
  });

  return errors;
}

/**
 * Generate sample Excel template
 */
export function generateSampleTemplate(competitionName = "") {
  const sampleData = [
    [
      "Full Name",
      "Email",
      "Phone",
      "WhatsApp",
      "Gender",
      "Department",
      "Student ID",
      "Is Leader",
    ],
    [
      "John Doe (Leader)",
      "john@example.com",
      "+91 9876543210",
      "+91 9876543210",
      "Male",
      "Computer Science",
      "CS2024001",
      "Yes",
    ],
    [
      "Jane Smith",
      "jane@example.com",
      "+91 9876543211",
      "+91 9876543211",
      "Female",
      "Electronics",
      "EC2024002",
      "No",
    ],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Team Members");

  // Auto-adjust column widths
  const colWidths = sampleData[0].map((header, i) => ({
    wch:
      Math.max(
        header.length,
        ...sampleData
          .slice(1)
          .map((row) => (row[i] ? String(row[i]).length : 10))
      ) + 2,
  }));
  worksheet["!cols"] = colWidths;

  // Generate file
  const filename = competitionName 
    ? `YouthVibe_${competitionName}_Template.xlsx`
    : "YouthVibe_Team_Template.xlsx";
  XLSX.writeFile(workbook, filename);
}

/**
 * Export team members to Excel
 */
export function exportTeamMembers(members, filename = "team_members.xlsx") {
  const headers = [
    "Full Name",
    "Email",
    "Phone",
    "WhatsApp",
    "Gender",
    "Department",
    "Student ID",
  ];

  const data = [
    headers,
    ...members.map((member) => [
      member.fullName,
      member.email,
      member.phone,
      member.whatsapp,
      member.gender,
      member.department,
      member.studentId,
    ]),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Team Members");

  XLSX.writeFile(workbook, filename);
}

export default {
  parseExcelFile,
  generateSampleTemplate,
  exportTeamMembers,
};
