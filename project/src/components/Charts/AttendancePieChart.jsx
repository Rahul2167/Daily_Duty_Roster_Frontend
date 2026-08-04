import React from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const AttendancePieChart = ({ attendanceData = [] }) => {
  const counts = {
    Present: 0,
    Absent: 0,
    Late: 0,
    "On Leave": 0,
    "Weekly Off": 0,
  };

  attendanceData.forEach((item) => {
    if (item.status === "Present") counts.Present++;
    else if (item.status === "Absent") counts.Absent++;
    else if (item.status === "Late") counts.Late++;
    else if (item.status === "Leave" || item.status === "On Leave") counts["On Leave"]++;
    else if (item.status === "Weekly Off") counts["Weekly Off"]++;
  });

  const data = {
    labels: ["Present", "Absent", "Late", "On Leave", "Weekly Off"],
    datasets: [
      {
        data: [
          counts.Present,
          counts.Absent,
          counts.Late,
          counts["On Leave"],
          counts["Weekly Off"],
        ],
        backgroundColor: [
          "#10B981", // Present - Green
          "#EF4444", // Absent - Red
          "#F59E0B", // Late - Amber
          "#06B6D4", // On Leave - Cyan
          "#6B7280", // Weekly Off - Gray
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          font: { size: 12, family: "Inter" },
        },
      },
      tooltip: {
        backgroundColor: "#0B3D91",
        titleFont: { size: 13, weight: "bold" },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  return (
    <div style={{ height: "260px" }}>
      <Pie data={data} options={options} />
    </div>
  );
};

export default AttendancePieChart;
