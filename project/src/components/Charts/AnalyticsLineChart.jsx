import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AnalyticsLineChart = () => {
  const data = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        fill: true,
        label: "Duty Completion Rate (%)",
        data: [96, 98, 95, 99],
        borderColor: "#0B3D91",
        backgroundColor: "rgba(11, 61, 145, 0.1)",
        tension: 0.3,
        pointBackgroundColor: "#0B3D91",
      },
      {
        fill: true,
        label: "On-Time Arrival Rate (%)",
        data: [91, 93, 90, 95],
        borderColor: "#10B981",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        tension: 0.3,
        pointBackgroundColor: "#10B981",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: { usePointStyle: true, font: { size: 12 } },
      },
    },
    scales: {
      y: { min: 80, max: 100 },
    },
  };

  return (
    <div style={{ height: "260px" }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default AnalyticsLineChart;
