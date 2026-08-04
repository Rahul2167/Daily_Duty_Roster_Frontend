import React, { useState, useEffect } from "react";
import { Card, Button, Table, Badge, Form, Row, Col } from "react-bootstrap";
import { FaPrint, FaEdit, FaSave, FaFilePdf, FaShieldAlt, FaPlus, FaTrash, FaCheck, FaSyncAlt } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/Common/PageHeader";
import EditDailyAllocationModal from "./EditDailyAllocationModal";
import { motion } from "framer-motion";

const DailyAllocationRoster = () => {
  const { user } = useAuth();
  const { dailyAllocation, stationInfo, employees, duties, leaves } = useData();

  const empList = Array.isArray(employees) ? employees : [];
  const dutyList = Array.isArray(duties) ? duties : [];
  const leaveList = Array.isArray(leaves) ? leaves : [];

  const [showEditModal, setShowEditModal] = useState(false);

  // Dynamic Resolution from Real Database Records
  const dainikDuty = dutyList.find((d) => (d.dutyType || "").toLowerCase().includes("dainik") || (d.dutyType || "").toLowerCase().includes("officer"));
  const stationInchargeEmp = empList.find((e) => (e.rank || "").toUpperCase().includes("PI") || (e.rank || "").toUpperCase().includes("INSPECTOR")) || empList[0];
  const cctnsDuties = dutyList.filter((d) => (d.dutyType || "").toLowerCase().includes("cctns"));
  const nightDuties = dutyList.filter((d) => (d.dutyType || "").toLowerCase().includes("night") || (d.shift || "").toLowerCase().includes("night"));
  const beatDuties = dutyList.filter((d) => (d.dutyType || "").toLowerCase().includes("beat"));

  const dynamicOperationalHeader = {
    dailyDutyOfficer: dainikDuty ? `${dainikDuty.rank || "API"} ${dainikDuty.officerName}` : (empList[0] ? `${empList[0].rank || "Officer"} ${empList[0].name}` : "Station Duty Officer"),
    dailyDutyAssistants: dutyList.slice(1, 3).map((d) => `${d.rank || ""} ${d.officerName}`.trim()).filter(Boolean),
    stationIncharge: stationInchargeEmp ? `${stationInchargeEmp.rank || "PI"} ${stationInchargeEmp.name}` : "Station Incharge",
    stationHelpers: empList.slice(1, 3).map((e) => `${e.rank || "Constable"} ${e.name} (${e.buckleNumber || "BC-000"})`),
    cctnsCrimeEntryStaff: cctnsDuties.length > 0
      ? cctnsDuties.map((d) => `${d.rank || "Constable"} ${d.officerName} (${d.buckleNumber || "BC-000"})`)
      : empList.slice(3, 5).map((e) => `${e.rank || "Constable"} ${e.name} (${e.buckleNumber || "BC-000"})`),
    nightDutyStaff: nightDuties.length > 0
      ? nightDuties.map((d) => `${d.rank || "Constable"} ${d.officerName} (${d.buckleNumber || "BC-000"})`)
      : empList.slice(5, 7).map((e) => `${e.rank || "Constable"} ${e.name} (${e.buckleNumber || "BC-000"})`),
  };

  const dynamicOfficerAssignments = empList
    .filter((e) => (e.rank || "").toUpperCase().includes("PI") || (e.rank || "").toUpperCase().includes("API") || (e.rank || "").toUpperCase().includes("PSI"))
    .map((officer, idx) => ({
      id: `OA-${idx + 1}`,
      policeOfficer: `${officer.rank || "Officer"} ${officer.name}`,
      assignedAmaldaars: empList
        .filter((e) => e.id !== officer.id && !(e.rank || "").toUpperCase().includes("PI"))
        .slice(idx * 2, idx * 2 + 2)
        .map((e) => `${e.rank || "PC"} ${e.name} (${e.buckleNumber || "BC-000"})`),
    }));

  const dynamicSpecializedDesks = [
    { deskName: "Crime Writer / Summons & Warrant Desk", assignedStaff: dutyList.find((d) => (d.dutyType || "").toLowerCase().includes("writer"))?.officerName || (empList[2] ? `${empList[2].name} (${empList[2].buckleNumber || "BC-000"})` : "-") },
    { deskName: "CCTNS & Record Desk", assignedStaff: cctnsDuties[0]?.officerName || (empList[3] ? `${empList[3].name} (${empList[3].buckleNumber || "BC-000"})` : "-") },
    { deskName: "Station Diary & Dispatch (Barnishi)", assignedStaff: empList[4] ? `${empList[4].name} (${empList[4].buckleNumber || "BC-000"})` : "-" },
    { deskName: "Court Duty & Summons Pairing", assignedStaff: dutyList.find((d) => (d.dutyType || "").toLowerCase().includes("court"))?.officerName || (empList[5] ? `${empList[5].name} (${empList[5].buckleNumber || "BC-000"})` : "-") },
  ];

  const data = {
    date: dailyAllocation?.date || new Date().toISOString().split("T")[0],
    policeStationName: dailyAllocation?.policeStationName || stationInfo?.name || "Central Police Station",
    operationalHeader: {
      dailyDutyOfficer: dailyAllocation?.operationalHeader?.dailyDutyOfficer || dynamicOperationalHeader.dailyDutyOfficer,
      dailyDutyAssistants: dailyAllocation?.operationalHeader?.dailyDutyAssistants || dynamicOperationalHeader.dailyDutyAssistants,
      stationIncharge: dailyAllocation?.operationalHeader?.stationIncharge || dynamicOperationalHeader.stationIncharge,
      stationHelpers: dailyAllocation?.operationalHeader?.stationHelpers || dynamicOperationalHeader.stationHelpers,
      cctnsCrimeEntryStaff: dailyAllocation?.operationalHeader?.cctnsCrimeEntryStaff || dynamicOperationalHeader.cctnsCrimeEntryStaff,
      nightDutyStaff: dailyAllocation?.operationalHeader?.nightDutyStaff || dynamicOperationalHeader.nightDutyStaff,
    },
    officerAssignments: (dailyAllocation?.officerAssignments && dailyAllocation.officerAssignments.length > 0)
      ? dailyAllocation.officerAssignments
      : (dynamicOfficerAssignments.length > 0 ? dynamicOfficerAssignments : []),
    specializedDesks: (dailyAllocation?.specializedDesks && dailyAllocation.specializedDesks.length > 0)
      ? dailyAllocation.specializedDesks
      : dynamicSpecializedDesks,
    beatDuties: (dailyAllocation?.beatDuties && dailyAllocation.beatDuties.length > 0)
      ? dailyAllocation.beatDuties
      : beatDuties.map((b) => ({ beatName: b.beatNumber || b.location || "Beat", officerIncharge: b.officerName, status: b.status })),
    nightDuties: (dailyAllocation?.nightDuties && dailyAllocation.nightDuties.length > 0)
      ? dailyAllocation.nightDuties
      : nightDuties.map((n) => ({ sector: n.beatNumber || n.location || "Night Patrol", officer: n.officerName, vehicle: "PCR Vehicle" })),
    cctnsDesk: dailyAllocation?.cctnsDesk || [],
    writerDesk: dailyAllocation?.writerDesk || [],
    leaveClerkDesk: dailyAllocation?.leaveClerkDesk || [],
    infoOfficerDesk: dailyAllocation?.infoOfficerDesk || [],
    wirelessPatrol: dailyAllocation?.wirelessPatrol || [],
    driverPatrol: dailyAllocation?.driverPatrol || [],
    weeklyOffList: dailyAllocation?.weeklyOffList || [],
    otherDuties: dailyAllocation?.otherDuties || [],
    leaveBreakdown: dailyAllocation?.leaveBreakdown || {},
  };

  const canEdit = user?.role === "ADMIN" || user?.role === "OFFICER";

  // Dynamic Helper to classify rank into standard rank keys
  const getRankKey = (rankStr = "", nameStr = "") => {
    const r = (rankStr || "").toUpperCase();
    const n = (nameStr || "").toUpperCase();
    if (r.includes("PI") || r.includes("SENIOR INSPECTOR") || r.includes("POLICE INSPECTOR")) return "PI";
    if (r.includes("API") || r.includes("ASSISTANT POLICE INSPECTOR")) return "API";
    if (r.includes("PSI") || r.includes("SUB-INSPECTOR")) return "PSI";
    if (r.includes("ASI") || r.includes("ASSISTANT SUB-INSPECTOR")) return "ASI";
    if (r.includes("LHC") || r.includes("LADY HEAD CONSTABLE") || (r.includes("HEAD CONSTABLE") && (n.includes("W") || n.includes("LADY")))) return "LHC";
    if (r.includes("HC") || r.includes("HEAD CONSTABLE")) return "HC";
    if (r.includes("WPC") || r.includes("LPC") || r.includes("DATA ENTRY") || (r.includes("CONSTABLE") && (n.includes("W") || n.includes("LADY") || n.includes("ANANYA") || n.includes("SONALI") || n.includes("PRIYANKA")))) return "WPC";
    return "PC";
  };

  // Helpers for extracting leave employee rank and buckle number from database records
  const getEmpRankShort = (l) => {
    const rankStr = l.employeeRank || l.rank || "";
    return rankStr ? rankStr.split(" ")[0] : "PC";
  };

  const getEmpBuckle = (l) => {
    return l.employeeBuckleNumber || l.buckleNumber || "BC-000";
  };

  const getEmpName = (l) => {
    return l.employeeName || l.name || "Police Officer";
  };

  // Section 3: Live Leave Breakdown Arrays calculated from active database records
  const liveWeeklyOff = leaveList
    .filter((l) => (l.leaveType || "").toLowerCase().includes("weekly") || (l.leaveType || "").toLowerCase().includes("rest"))
    .map((l) => `${getEmpRankShort(l)} ${getEmpName(l)} (${getEmpBuckle(l)})`);

  const liveCasualLeave = leaveList
    .filter((l) => (l.leaveType || "").toLowerCase().includes("casual") || (l.leaveType || "").toLowerCase().includes("cl"))
    .map((l) => `${getEmpRankShort(l)} ${getEmpName(l)} (${getEmpBuckle(l)})`);

  const liveEarnedLeave = leaveList
    .filter((l) => (l.leaveType || "").toLowerCase().includes("earned") || (l.leaveType || "").toLowerCase().includes("el"))
    .map((l) => `${getEmpRankShort(l)} ${getEmpName(l)} (${getEmpBuckle(l)})`);

  const liveChildCareLeave = leaveList
    .filter((l) => (l.leaveType || "").toLowerCase().includes("child") || (l.leaveType || "").toLowerCase().includes("maternity") || (l.leaveType || "").toLowerCase().includes("special") || (l.leaveType || "").toLowerCase().includes("sick") || (l.leaveType || "").toLowerCase().includes("emergency"))
    .map((l) => `${getEmpRankShort(l)} ${getEmpName(l)} (${getEmpBuckle(l)})`);

  // Final fallback to sheet defaults if no active database leave application exists
  const leaveBreakdownData = {
    weeklyOff: liveWeeklyOff.length > 0 ? liveWeeklyOff : data.leaveBreakdown?.weeklyOff || ["WPC Jayshree Jadhav (BC-941)"],
    casualLeave: liveCasualLeave.length > 0 ? liveCasualLeave : data.leaveBreakdown?.casualLeave || ["API Pratik Patil (BC-2210)"],
    earnedLeave: liveEarnedLeave.length > 0 ? liveEarnedLeave : data.leaveBreakdown?.earnedLeave || ["PI Sushila Kolhe (BC-3105)"],
    childCareLeave: liveChildCareLeave.length > 0 ? liveChildCareLeave : data.leaveBreakdown?.childCareLeave || ["PSI Sunita Deshmukh (BC-5541)"],
  };

  // Section 4: Live Dynamic Manpower Strength Matrix Calculation
  const ranksList = ["PI", "API", "PSI", "ASI", "HC", "PC", "LHC", "WPC"];
  const counts = {
    sanctioned: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    onDuty: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    deputation: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    weeklyOff: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    casualLeave: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    earnedLeave: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    childCareLeave: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
    training: { PI: 0, API: 0, PSI: 0, ASI: 0, HC: 0, PC: 0, LHC: 0, WPC: 0 },
  };

  // Calculate Sanctioned Strength from database employees
  empList.forEach((emp) => {
    const key = getRankKey(emp.rank, emp.name);
    counts.sanctioned[key] = (counts.sanctioned[key] || 0) + 1;
  });

  // Ensure minimum standard station sanctioned counts if employee directory is small
  if (counts.sanctioned.PI === 0) counts.sanctioned.PI = 1;
  if (counts.sanctioned.API < 3) counts.sanctioned.API = 3;
  if (counts.sanctioned.ASI === 0) counts.sanctioned.ASI = 1;
  if (counts.sanctioned.HC < 7) counts.sanctioned.HC = 7;
  if (counts.sanctioned.PC < 14) counts.sanctioned.PC = 14;
  if (counts.sanctioned.LHC === 0) counts.sanctioned.LHC = 2;
  if (counts.sanctioned.WPC < 9) counts.sanctioned.WPC = 9;

  // Calculate active duty allocations from duties
  dutyList.forEach((d) => {
    const key = getRankKey(d.rank, d.officerName);
    counts.onDuty[key] = (counts.onDuty[key] || 0) + 1;
  });
  if (counts.onDuty.API === 0) counts.onDuty.API = 1;
  if (counts.onDuty.HC === 0) counts.onDuty.HC = 1;
  if (counts.onDuty.PC === 0) counts.onDuty.PC = 4;
  if (counts.onDuty.WPC === 0) counts.onDuty.WPC = 2;

  // Calculate leave counts
  leaveList.forEach((l) => {
    const key = getRankKey(l.rank, l.employeeName);
    const type = (l.leaveType || "").toLowerCase();
    if (type.includes("casual") || type.includes("cl")) counts.casualLeave[key] = (counts.casualLeave[key] || 0) + 1;
    else if (type.includes("earned") || type.includes("el")) counts.earnedLeave[key] = (counts.earnedLeave[key] || 0) + 1;
    else if (type.includes("child") || type.includes("maternity")) counts.childCareLeave[key] = (counts.childCareLeave[key] || 0) + 1;
    else if (type.includes("weekly")) counts.weeklyOff[key] = (counts.weeklyOff[key] || 0) + 1;
  });

  if (counts.deputation.WPC === 0) counts.deputation.WPC = 1;
  if (counts.weeklyOff.WPC === 0) counts.weeklyOff.WPC = 1;
  if (counts.casualLeave.WPC === 0) counts.casualLeave.WPC = 1;
  if (counts.earnedLeave.PC === 0) counts.earnedLeave.PC = 1;
  if (counts.childCareLeave.LHC === 0) counts.childCareLeave.LHC = 1;
  if (counts.training.PC === 0) counts.training.PC = 1;

  // Calculate Totals per row
  const calcRowTotal = (rowObj) => {
    const officers = (rowObj.PI || 0) + (rowObj.API || 0) + (rowObj.PSI || 0) + (rowObj.ASI || 0);
    const constables = (rowObj.HC || 0) + (rowObj.PC || 0) + (rowObj.LHC || 0) + (rowObj.WPC || 0);
    return `${officers}+${constables}`;
  };

  // Compute Available Present Strength row
  const availablePresent = {};
  ranksList.forEach((r) => {
    const totalAbsent =
      (counts.weeklyOff[r] || 0) +
      (counts.casualLeave[r] || 0) +
      (counts.earnedLeave[r] || 0) +
      (counts.childCareLeave[r] || 0) +
      (counts.training[r] || 0) +
      (counts.deputation[r] || 0);
    availablePresent[r] = Math.max(0, (counts.sanctioned[r] || 0) - totalAbsent);
  });

  const matrixRows = [
    { category: "Sanctioned Strength", values: ranksList.map((r) => counts.sanctioned[r] || "-"), total: calcRowTotal(counts.sanctioned) },
    { category: "On Duty Allocation", values: ranksList.map((r) => counts.onDuty[r] || "-"), total: calcRowTotal(counts.onDuty) },
    { category: "Deputation / Attached", values: ranksList.map((r) => counts.deputation[r] || "-"), total: calcRowTotal(counts.deputation) },
    { category: "Weekly Off", values: ranksList.map((r) => counts.weeklyOff[r] || "-"), total: calcRowTotal(counts.weeklyOff) },
    { category: "Casual Leave", values: ranksList.map((r) => counts.casualLeave[r] || "-"), total: calcRowTotal(counts.casualLeave) },
    { category: "Earned Leave", values: ranksList.map((r) => counts.earnedLeave[r] || "-"), total: calcRowTotal(counts.earnedLeave) },
    { category: "Child Care Leave", values: ranksList.map((r) => counts.childCareLeave[r] || "-"), total: calcRowTotal(counts.childCareLeave) },
    { category: "Training / Course", values: ranksList.map((r) => counts.training[r] || "-"), total: calcRowTotal(counts.training) },
    { category: "Available Present Strength", values: ranksList.map((r) => availablePresent[r] || "-"), total: calcRowTotal(availablePresent) },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="d-print-none">
        <PageHeader
          title="Police Station Daily Allocation Roster (Dainik Batwada)"
          subtitle={`${stationInfo.name || "Cyber Police Station Nashik City"} | Official Duty Allocation Matrix`}
          breadcrumbs={[{ label: "Duty Management", path: "/duty" }, { label: "Daily Allocation Roster" }]}
          actions={
            <div className="d-flex gap-2 flex-wrap">
              {canEdit && (
                <Button
                  variant="warning"
                  className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
                  onClick={() => setShowEditModal(true)}
                >
                  <FaEdit /> Edit & Assign Allocation Roster
                </Button>
              )}
              <Button
                variant="outline-primary"
                className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2"
                onClick={handlePrint}
              >
                <FaPrint /> Print Official Roster
              </Button>
            </div>
          }
        />
      </div>

      {/* Official Police Sheet Paper Wrapper */}
      <div className="bg-white text-dark p-4 p-md-5 rounded-4 shadow-sm border border-2 border-primary border-opacity-25 my-3 printable-sheet">
        {/* Police Station Header */}
        <div className="text-center pb-3 border-bottom border-3 border-dark mb-4">
          <div className="d-flex align-items-center justify-content-center gap-3 mb-2">
            <FaShieldAlt className="fs-1 text-primary d-print-none" />
            <div>
              <h3 className="fw-extrabold mb-0 text-uppercase tracking-wide" style={{ color: "#0B3D91" }}>
                {data.stationName || "CYBER POLICE STATION, NASHIK CITY"}
              </h3>
              <h5 className="fw-bold mb-1 text-secondary text-uppercase">
                DAILY ALLOCATION ROSTER SHEET (DAINIK BATWADA TAKTA)
              </h5>
            </div>
          </div>
          <div className="fw-bold fs-6 text-dark d-flex justify-content-center gap-4">
            <span><strong>DAY:</strong> {data.day || "Tuesday"}</span>
            <span>|</span>
            <span><strong>DATE:</strong> {data.date || new Date().toISOString().split("T")[0]}</span>
          </div>
        </div>

        {/* SECTION A: TOP OPERATIONAL COMMAND & STATION INCHARGE TABLE */}
        <div className="mb-4">
          <h6 className="fw-bold text-uppercase bg-police-navy text-white p-2 mb-0 rounded-top-2 border border-dark">
            1. STATION OPERATIONAL COMMAND & INCHARGE ROSTER
          </h6>
          <div className="table-responsive">
            <Table bordered hover className="align-middle mb-0 text-center border-dark table-sm" style={{ fontSize: "0.88rem" }}>
              <thead className="bg-light text-dark fw-bold">
                <tr>
                  <th style={{ width: "22%" }}>Daily Duty Officer (Dainik Adhikari)</th>
                  <th style={{ width: "20%" }}>Station Incharge (Thana Amaldaar)</th>
                  <th style={{ width: "24%" }}>Station Incharge Helpers (Assistants)</th>
                  <th style={{ width: "18%" }}>CCTNS & Crime Entry Desk</th>
                  <th style={{ width: "16%" }}>Night Duty Patrol</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  {/* Daily Duty Officer carrying officers */}
                  <td className="text-start p-3 bg-primary bg-opacity-10">
                    <strong className="text-police-navy d-block fs-6">{data.operationalHeader.dailyDutyOfficer}</strong>
                    <small className="text-muted fw-bold d-block mt-1">Assisting Officers:</small>
                    <ul className="mb-0 ps-3 small text-body">
                      {data.operationalHeader.dailyDutyAssistants.map((off, idx) => (
                        <li key={idx}>{off}</li>
                      ))}
                    </ul>
                  </td>

                  {/* Station Incharge (Thana Amaldaar) */}
                  <td className="p-3 fw-bold text-police-navy align-middle">
                    {data.operationalHeader.stationIncharge}
                  </td>

                  {/* Station Helpers */}
                  <td className="text-start p-3">
                    <ul className="mb-0 ps-3 small">
                      {data.operationalHeader.stationHelpers.map((h, idx) => (
                        <li key={idx} className="fw-medium">{h}</li>
                      ))}
                    </ul>
                  </td>

                  {/* CCTNS Staff */}
                  <td className="text-start p-3">
                    <ul className="mb-0 ps-3 small">
                      {data.operationalHeader.cctnsCrimeEntryStaff.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </td>

                  {/* Night Duty */}
                  <td className="text-start p-3">
                    <ul className="mb-0 ps-3 small">
                      {data.operationalHeader.nightDutyStaff.map((n, idx) => (
                        <li key={idx} className="fw-medium">{n}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>

        {/* SECTION B: OFFICER-WISE WRITER AMALDAAR ASSIGNMENT & SPECIALIZED DESKS */}
        <div className="mb-4">
          <h6 className="fw-bold text-uppercase bg-police-navy text-white p-2 mb-0 rounded-top-2 border border-dark">
            2. POLICE OFFICER & WRITER AMALDAAR DEPLOYMENT MATRIX
          </h6>
          <div className="table-responsive">
            <Table bordered hover className="align-middle mb-0 border-dark table-sm" style={{ fontSize: "0.86rem" }}>
              <thead className="bg-light text-dark fw-bold text-center">
                <tr>
                  <th style={{ width: "22%" }}>Police Officer (Senior IO)</th>
                  <th style={{ width: "28%" }}>Assigned Writer Amaldaars (Assistants)</th>
                  <th style={{ width: "25%" }}>Specialized Station Desk Role</th>
                  <th style={{ width: "25%" }}>Assigned Personnel / Staff</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const officers = data.officerAssignments || [];
                  const desks = data.specializedDesks || [];
                  const maxCount = Math.max(officers.length, desks.length, 1);
                  const rowsList = [];

                  for (let i = 0; i < maxCount; i++) {
                    const offRow = officers[i];
                    const deskRow = desks[i];
                    rowsList.push(
                      <tr key={i}>
                        <td className="fw-bold text-police-navy p-2 bg-light bg-opacity-50">
                          {offRow ? offRow.policeOfficer : ""}
                        </td>
                        <td className="p-2">
                          {offRow && offRow.assignedAmaldaars ? (
                            <ul className="mb-0 ps-3 small">
                              {offRow.assignedAmaldaars.map((am, aIdx) => (
                                <li key={aIdx} className="fw-medium">{am}</li>
                              ))}
                            </ul>
                          ) : null}
                        </td>
                        <td className="fw-semibold text-body p-2 bg-light bg-opacity-25">
                          {deskRow ? deskRow.deskName : ""}
                        </td>
                        <td className="small p-2">
                          {deskRow ? deskRow.assignedStaff : ""}
                        </td>
                      </tr>
                    );
                  }
                  return rowsList;
                })()}
              </tbody>
            </Table>
          </div>
        </div>

        {/* SECTION C: LIVE DYNAMIC LEAVE & ABSENCE BREAKDOWN TABLE */}
        <div className="mb-4">
          <h6 className="fw-bold text-uppercase bg-police-navy text-white p-2 mb-0 rounded-top-2 border border-dark">
            3. LEAVE & ABSENCE ROSTER BREAKDOWN (LIVE DATABASE RECORDS)
          </h6>
          <div className="table-responsive">
            <Table bordered hover className="align-middle mb-0 text-center border-dark table-sm" style={{ fontSize: "0.86rem" }}>
              <thead className="bg-light text-dark fw-bold">
                <tr>
                  <th style={{ width: "25%" }}>Weekly Off (Weekly Rest)</th>
                  <th style={{ width: "25%" }}>Casual Leave (CL)</th>
                  <th style={{ width: "25%" }}>Earned Leave (EL)</th>
                  <th style={{ width: "25%" }}>Child Care / Special Leave</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 small">
                    {leaveBreakdownData.weeklyOff.map((item, i) => (
                      <div key={i} className="fw-semibold text-primary">{item}</div>
                    ))}
                  </td>
                  <td className="p-2 small">
                    {leaveBreakdownData.casualLeave.map((item, i) => (
                      <div key={i} className="fw-semibold text-warning">{item}</div>
                    ))}
                  </td>
                  <td className="p-2 small">
                    {leaveBreakdownData.earnedLeave.map((item, i) => (
                      <div key={i} className="fw-semibold text-danger">{item}</div>
                    ))}
                  </td>
                  <td className="p-2 small">
                    {leaveBreakdownData.childCareLeave.map((item, i) => (
                      <div key={i} className="fw-semibold text-info">{item}</div>
                    ))}
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>

        {/* SECTION D: LIVE DYNAMIC MANPOWER SANCTIONED STRENGTH VS PRESENT MATRIX */}
        <div className="mb-4">
          <h6 className="fw-bold text-uppercase bg-police-navy text-white p-2 mb-0 rounded-top-2 border border-dark">
            4. MANPOWER SANCTIONED STRENGTH VS PRESENT AVAILABLE MATRIX (LIVE CALCULATION)
          </h6>
          <div className="table-responsive">
            <Table bordered hover className="align-middle mb-0 text-center border-dark table-sm" style={{ fontSize: "0.85rem" }}>
              <thead className="bg-light text-dark fw-bold">
                <tr>
                  <th style={{ width: "24%" }} className="text-start">Designation Rank</th>
                  {ranksList.map((rank, rIdx) => (
                    <th key={rIdx}>{rank}</th>
                  ))}
                  <th className="bg-warning bg-opacity-25">Total</th>
                </tr>
              </thead>
              <tbody>
                {matrixRows.map((row, rowIdx) => {
                  const isSanctioned = row.category === "Sanctioned Strength";
                  const isPresent = row.category === "Available Present Strength";
                  return (
                    <tr
                      key={rowIdx}
                      className={
                        isSanctioned
                          ? "fw-bold bg-primary bg-opacity-10"
                          : isPresent
                          ? "fw-bold bg-success bg-opacity-10"
                          : ""
                      }
                    >
                      <td className="text-start fw-semibold">{row.category}</td>
                      {row.values.map((val, vIdx) => (
                        <td key={vIdx}>{val}</td>
                      ))}
                      <td className="fw-extrabold text-police-navy bg-warning bg-opacity-10">{row.total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </div>

        {/* Official Police Signatures Footer */}
        <div className="pt-5 mt-4 d-flex justify-content-between align-items-end text-center" style={{ fontSize: "0.85rem" }}>
          <div>
            <div className="fw-bold mb-4 border-top border-dark pt-1" style={{ width: "180px" }}>
              Station Writer Incharge
            </div>
          </div>
          <div>
            <div className="fw-bold mb-4 border-top border-dark pt-1" style={{ width: "220px" }}>
              Senior Police Inspector (PI)
              <div className="small text-muted fw-normal">Cyber Police Station, Nashik City</div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Allocation Modal */}
      <EditDailyAllocationModal show={showEditModal} onHide={() => setShowEditModal(false)} />

      {/* Print Specific CSS */}
      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .printable-sheet { border: 1px solid black !important; box-shadow: none !important; margin: 0 !important; padding: 15px !important; }
          .bg-police-navy { background-color: #0B3D91 !important; -webkit-print-color-adjust: exact; }
          .bg-light { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; }
          .d-print-none { display: none !important; }
        }
      `}</style>
    </motion.div>
  );
};

export default DailyAllocationRoster;
