const fs = require("fs");
const path = require("path");
const {
  STORAGE_KEY,
  loadRequests,
  saveRequests,
  generateRequestId,
  calculateDays,
  validateLeaveInput,
  updateLeaveStatus
} = require("../app/app.js");

describe("ITTechGenie Leave Portal - Automated Validation Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = `
      <span id="stat-total"></span>
      <span id="stat-pending"></span>
      <span id="stat-approved"></span>
      <span id="stat-rejected"></span>
      <tbody id="employee-table-body"></tbody>
      <tbody id="manager-table-body"></tbody>
    `;
  });

  test("1. Required application files exist", () => {
    expect(fs.existsSync(path.join(__dirname, "../app/index.html"))).toBe(true);
    expect(fs.existsSync(path.join(__dirname, "../app/styles.css"))).toBe(true);
    expect(fs.existsSync(path.join(__dirname, "../app/app.js"))).toBe(true);
  });

  test("2. Generates unique Leave Request IDs", () => {
    const existing = [{ requestId: "REQ-2026-1001" }];
    const id1 = generateRequestId(existing);
    const id2 = generateRequestId([...existing, { requestId: id1 }]);
    expect(id1).toMatch(/^REQ-\d{4}-\d{4}$/);
    expect(id1).not.toBe(id2);
  });

  test("3. Date validation rejects End Date earlier than Start Date", () => {
    const err = validateLeaveInput({
      empName: "Arun Kumar",
      empId: "ITG-305",
      department: "Development",
      leaveType: "Casual Leave",
      startDate: "2026-12-15",
      endDate: "2026-12-10",
      reason: "Personal work"
    });
    expect(err).toBe("End Date cannot be earlier than Start Date.");
  });

  test("4. Calculates accurate leave days", () => {
    expect(calculateDays("2026-12-10", "2026-12-12")).toBe(3);
  });

  test("5. Manager approval & rejection updates status and persists in localStorage", () => {
    const sample = [{
      requestId: "REQ-2026-5555",
      empName: "Meera R",
      empId: "ITG-410",
      department: "Training",
      leaveType: "Annual Leave",
      startDate: "2026-12-20",
      endDate: "2026-12-21",
      days: 2,
      reason: "Vacation",
      status: "Pending",
      managerRemark: ""
    }];
    saveRequests(sample);

    updateLeaveStatus("REQ-2026-5555", "Approved");
    let stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored[0].status).toBe("Approved");

    updateLeaveStatus("REQ-2026-5555", "Rejected");
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored[0].status).toBe("Rejected");
  });
});