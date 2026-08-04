import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const MonthlyBarChart = () => {
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    datasets: [
      {
        label: "Present (%)",
        data: [94, 92, 95, 91, 96, 93, 97, 95],
        backgroundColor: "#0B3D91",
        borderRadius: 6,
      },
      {
        label: "Leaves (%)",
        data: [4, 6, 3, 7, 3, 5, 2, 4],
        backgroundColor: "#FF9800",
        borderRadius: 6,
      },
      {
        label: "Absences (%)",
        data: [2, 2, 2, 2, 1, 2, 1, 1],
        backgroundColor: "#EF4444",
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          font: { size: 12, family: "Inter" },
        },
      },
      tooltip: {
        backgroundColor: "#072559",
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
      },
      y: {
        max: 100,
        grid: { color: "rgba(0, 0, 0, 0.05)" },
      },
    },
  };

  return (
    <div style={{ height: "260px" }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default MonthlyBarChart;
