import React from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const DutyDistributionChart = ({ dutiesData = [] }) => {
  const dutyCounts = {};
  dutiesData.forEach((d) => {
    const type = d.dutyType || "Other Duty";
    dutyCounts[type] = (dutyCounts[type] || 0) + 1;
  });

  const labels = Object.keys(dutyCounts).length > 0 ? Object.keys(dutyCounts) : ["Law & Order", "Beat Duty", "CCTNS", "Crime Writer", "Wireless", "Court Duty"];
  const counts = Object.keys(dutyCounts).length > 0 ? Object.values(dutyCounts) : [3, 4, 2, 2, 2, 1];

  const data = {
    labels: labels,
    datasets: [
      {
        data: counts,
        backgroundColor: [
          "#0B3D91",
          "#FF9800",
          "#10B981",
          "#8B5CF6",
          "#EC4899",
          "#06B6D4",
          "#64748B",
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
        position: "right",
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          font: { size: 11, family: "Inter" },
        },
      },
      tooltip: {
        backgroundColor: "#0B3D91",
        cornerRadius: 8,
      },
    },
    cutout: "65%",
  };

  return (
    <div style={{ height: "260px" }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default DutyDistributionChart;
