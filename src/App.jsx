import "./App.css";

import { useState } from "react";

import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#06b6d4", "#ef4444"];

function App() {

  const [totalRecords, setTotalRecords] = useState(0);
  const [detectedAnomalies, setDetectedAnomalies] = useState(0);
  const [accuracy, setAccuracy] = useState(0);

  const [anomalyRows, setAnomalyRows] = useState([]);

  const [lineData, setLineData] = useState([]);

  const [pieData, setPieData] = useState([]);

  const [insights, setInsights] = useState({
    highest_amount: 0,
    average_risk: 0,
    highest_risk_transaction: "",
    summary: "",
  });

  const handleFileUpload = async (event) => {

    const file = event.target.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("file", file);

    try {

      const response = await axios.post(
        "http://127.0.0.1:5000/upload",
        formData
      );

      setTotalRecords(response.data.total_records);

      setDetectedAnomalies(response.data.anomalies);

      setAccuracy(response.data.accuracy);

      setAnomalyRows(response.data.anomaly_rows);

      setLineData(response.data.chart_data);

      setPieData(response.data.pie_data);

      setInsights(response.data.insights);

      alert("Dataset uploaded successfully!");

    } catch (error) {

      console.error(error);

      alert("Upload failed");
    }
  };

  const downloadReport = () => {

    window.open(
      "http://127.0.0.1:5000/download-report",
      "_blank"
    );
  };

  return (

    <div className="app">

      {/* Sidebar */}
      <div className="sidebar">

        <h1 className="logo">Anomaly AI</h1>

        <ul>
          <li>Dashboard</li>
          <li>Upload Dataset</li>
          <li>Analytics</li>
          <li>Reports</li>
          <li>Settings</li>
        </ul>

      </div>

      {/* Main */}
      <div className="main">

        {/* Header */}
        <div className="header">

          <div>
            <h1>Anomaly Detection Dashboard</h1>

            <p>
              Machine Learning powered fraud & anomaly analytics
            </p>
          </div>

          <div className="header-buttons">

            <label className="upload-btn">

              Upload CSV

              <input
                type="file"
                accept=".csv"
                hidden
                onChange={handleFileUpload}
              />

            </label>

            <button
              className="download-btn"
              onClick={downloadReport}
            >
              Download Report
            </button>

          </div>

        </div>

        {/* Cards */}
        <div className="cards">

          <div className="card">
            <h3>Total Records</h3>
            <h1>{totalRecords}</h1>
          </div>

          <div className="card">
            <h3>Detected Anomalies</h3>
            <h1 className="red">
              {detectedAnomalies}
            </h1>
          </div>

          <div className="card">
            <h3>Detection Accuracy</h3>
            <h1 className="green">
              {accuracy}%
            </h1>
          </div>

        </div>

        {/* Insights */}
        <div className="insights-section">

          <div className="insight-card">
            <h3>Highest Transaction</h3>

            <h2>
              ${insights.highest_amount}
            </h2>
          </div>

          <div className="insight-card">
            <h3>Average Risk Score</h3>

            <h2>
              {insights.average_risk}
            </h2>
          </div>

          <div className="insight-card">
            <h3>Highest Risk Transaction</h3>

            <h2>
              {insights.highest_risk_transaction}
            </h2>
          </div>

        </div>

        {/* Summary */}
        <div className="summary-box">

          <h2>AI Summary</h2>

          <p>
            {insights.summary}
          </p>

        </div>

        {/* Charts */}
        <div className="charts">

          {/* Line Chart */}
          <div className="chart-card">

            <h2>Dynamic Anomaly Detection</h2>

            <ResponsiveContainer width="100%" height={300}>

              <LineChart data={lineData}>

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                />

                <YAxis stroke="#94a3b8" />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="anomalies"
                  stroke="#06b6d4"
                  strokeWidth={3}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

          {/* Pie Chart */}
          <div className="chart-card">

            <h2>Anomaly Distribution</h2>

            <ResponsiveContainer width="100%" height={340}>

              <PieChart>

                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={130}
                  dataKey="value"
                  label
                >

                  {pieData.map((entry, index) => (

                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />

                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Bottom */}
        <div className="bottom-section">

          {/* Table */}
          <div className="table-section">

            <h2>Detected Anomaly Rows</h2>

            <table>

              <thead>

                <tr>
                  <th>Row</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {anomalyRows.map((row, index) => (

                  <tr key={index}>

                    <td>
                      {Object.values(row)[0]}
                    </td>

                    <td>
                      <span className="status">
                        Anomaly
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* AI Monitoring */}
          <div className="info-panel">

            <h2>AI Monitoring</h2>

            <div className="info-card">

              <h3>Active Threats</h3>

              <p className="red">
                {detectedAnomalies}
              </p>

            </div>

            <div className="info-card">

              <h3>Risk Score</h3>

              <p className="yellow">
                {Math.round(100 - accuracy)}%
              </p>

            </div>

            <div className="info-card">

              <h3>AI Engine</h3>

              <p className="green">
                Online
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>

  );
}

export default App;