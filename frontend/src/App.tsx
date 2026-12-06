
import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { getSystemMetrics, type SystemMetrics } from "./services/system";

interface HealthResponse {
  status: string;
  service: string;
  message: string;
}

const API_BASE_URL = "http://localhost:8000";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);

  const [loading, setLoading] = useState(true);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState("--");

  // Backend health check
  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);

      if (!response.ok) {
        throw new Error("Backend health check failed");
      }

      const data: HealthResponse = await response.json();
      setHealth(data);
    } catch {
      setHealth(null);
    }
  };

  // System metrics fetch
  const loadMetrics = useCallback(async () => {
    try {
      const data = await getSystemMetrics();

      setSystemMetrics(data);
      setMetricsError(null);
      setLastChecked(new Date().toLocaleTimeString());
    } catch (error) {
      setMetricsError(
        error instanceof Error ? error.message : "Metrics unavailable"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + automatic refresh every 5 seconds
  const refreshDashboard = useCallback(async () => {
    await Promise.all([checkHealth(), loadMetrics()]);
  }, [loadMetrics]);

  useEffect(() => {
    refreshDashboard();

    const interval = setInterval(() => {
      refreshDashboard();
    }, 5000);

    return () => clearInterval(interval);
  }, [refreshDashboard]);

  // Dashboard card style
  const cardStyle: React.CSSProperties = {
    background: "#151b2b",
    border: "1px solid #263148",
    borderRadius: "12px",
    padding: "22px",
  };

  // Metric progress bar
  const renderProgress = (
    value: number,
    color: string
  ) => {
    const safeValue = Math.min(100, Math.max(0, value));

    return (
      <div
        style={{
          height: "8px",
          width: "100%",
          background: "#263148",
          borderRadius: "10px",
          overflow: "hidden",
          marginTop: "14px",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${safeValue}%`,
            background: color,
            borderRadius: "10px",
            transition: "width 0.5s ease",
          }}
        />
      </div>
    );
  };

  const cpu = systemMetrics?.metrics.cpu.usage_percent ?? 0;
  const memory = systemMetrics?.metrics.memory;
  const disk = systemMetrics?.metrics.disk;

  const navigation = [
    { name: "Overview", icon: "◈" },
    { name: "Infrastructure", icon: "☁" },
    { name: "Deployments", icon: "⇧" },
    { name: "Monitoring", icon: "◉" },
    { name: "CI/CD Pipelines", icon: "⟳" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#0b1020",
        color: "#e5e7eb",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          width: "240px",
          minHeight: "100vh",
          background: "#111827",
          borderRight: "1px solid #263148",
          padding: "24px 16px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <h2 style={{ color: "#60a5fa", marginBottom: "35px" }}>
          ☁ CloudPilot
        </h2>

        <p
          style={{
            color: "#6b7280",
            fontSize: "11px",
            letterSpacing: "1.5px",
          }}
        >
          PLATFORM
        </p>

        {navigation.map((item) => (
          <button
            key={item.name}
            onClick={() => setActivePage(item.name)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "12px",
              margin: "6px 0",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              background:
                activePage === item.name ? "#1e293b" : "transparent",
              color:
                activePage === item.name ? "#60a5fa" : "#9ca3af",
              fontSize: "14px",
            }}
          >
            <span style={{ marginRight: "12px" }}>{item.icon}</span>
            {item.name}
          </button>
        ))}

        <div
          style={{
            marginTop: "40px",
            padding: "14px",
            background: "#151b2b",
            borderRadius: "10px",
            border: "1px solid #263148",
          }}
        >
          <p style={{ color: "#9ca3af", fontSize: "12px" }}>
            Environment
          </p>
          <span style={{ color: "#34d399", fontSize: "13px" }}>
            ● Development
          </span>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "32px",
          overflowX: "auto",
        }}
      >
        {/* HEADER */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "30px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "26px" }}>
              {activePage}
            </h1>
            <p style={{ color: "#9ca3af", fontSize: "14px" }}>
              CloudPilot Infrastructure Management Platform
            </p>
          </div>

          <button
            onClick={refreshDashboard}
            disabled={loading}
            style={{
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "11px 18px",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Checking..." : "↻ Refresh Status"}
          </button>
        </header>

        {/* BACKEND STATUS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px",
            marginBottom: "24px",
          }}
        >
          <div style={cardStyle}>
            <p style={{ color: "#9ca3af", fontSize: "13px" }}>
              Backend API Status
            </p>

            <h2
              style={{
                color: health ? "#34d399" : "#f87171",
              }}
            >
              {health ? "Healthy" : "Offline"}
            </h2>

            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              {health?.message ?? "Backend connection unavailable"}
            </p>
          </div>

          <div style={cardStyle}>
            <p style={{ color: "#9ca3af", fontSize: "13px" }}>
              Backend Service
            </p>
            <h2>{health?.service ?? "CloudPilot Backend"}</h2>
            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              FastAPI service
            </p>
          </div>

          <div style={cardStyle}>
            <p style={{ color: "#9ca3af", fontSize: "13px" }}>
              Monitoring Status
            </p>
            <h2 style={{ color: systemMetrics ? "#34d399" : "#fbbf24" }}>
              {systemMetrics ? "Active" : "Waiting"}
            </h2>
            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              System metrics collection
            </p>
          </div>

          <div style={cardStyle}>
            <p style={{ color: "#9ca3af", fontSize: "13px" }}>
              Refresh Interval
            </p>
            <h2>5 Seconds</h2>
            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              Automatic updates
            </p>
          </div>
        </div>

        {/* LIVE METRICS TITLE */}
        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "20px" }}>Live Infrastructure Metrics</h2>
          <p style={{ fontSize: "13px", color: "#9ca3af" }}>
            CPU, Memory and Disk monitoring
          </p>
        </div>

        {/* CPU RAM DISK */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "18px",
            marginBottom: "24px",
          }}
        >
          {/* CPU */}
          <div style={cardStyle}>
            <p style={{ color: "#9ca3af" }}>CPU Usage</p>

            <h1 style={{ color: "#60a5fa", fontSize: "36px" }}>
              {systemMetrics ? `${cpu}%` : "--"}
            </h1>

            {renderProgress(cpu, "#3b82f6")}

            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              Processor utilization
            </p>
          </div>

          {/* MEMORY */}
          <div style={cardStyle}>
            <p style={{ color: "#9ca3af" }}>Memory Usage</p>

            <h1 style={{ color: "#34d399", fontSize: "36px" }}>
              {memory ? `${memory.usage_percent}%` : "--"}
            </h1>

            {renderProgress(memory?.usage_percent ?? 0, "#10b981")}

            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              {memory
              ? `${memory.used_gb} GB / ${memory.total_gb} GB`
              : "Loading memory..."}
            </p>
          </div>

          {/* DISK */}
          <div style={cardStyle}>
            <p style={{ color: "#9ca3af" }}>Disk Usage</p>

            <h1 style={{ color: "#fbbf24", fontSize: "36px" }}>
              {disk ? `${disk.usage_percent}%` : "--"}
            </h1>

            {renderProgress(disk?.usage_percent ?? 0, "#f59e0b")}

            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              {disk
              ? `${disk.used_gb} GB / ${disk.total_gb} GB`
              : "Loading disk..."}
            </p>
          </div>
        </div>

        {/* LOWER PANELS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "18px",
          }}
        >
          {/* SYSTEM INFORMATION */}
          <div style={cardStyle}>
            <h3>System Information</h3>

            <div style={{ marginTop: "20px", lineHeight: "2.2" }}>
              <p>
                <span style={{ color: "#9ca3af" }}>Platform:</span> CloudPilot
              </p>
              <p>
                <span style={{ color: "#9ca3af" }}>Backend:</span> FastAPI
              </p>
              <p>
                <span style={{ color: "#9ca3af" }}>Frontend:</span> React + TypeScript
              </p>
              <p>
                <span style={{ color: "#9ca3af" }}>Container:</span> Docker
              </p>
              <p>
                <span style={{ color: "#9ca3af" }}>API Port:</span> 8000
              </p>
            </div>
          </div>

          {/* ACTIVITY */}
          <div style={cardStyle}>
            <h3>Monitoring Activity</h3>

            <div style={{ marginTop: "20px" }}>
              <p style={{ color: "#34d399" }}>
                ● Backend {health ? "connected" : "disconnected"}
              </p>

              <p style={{ color: "#60a5fa" }}>
                ● Metrics {systemMetrics ? "received" : "waiting"}
              </p>

              <p style={{ color: "#fbbf24" }}>
                ● Auto refresh enabled
              </p>

              <p
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  marginTop: "25px",
                }}
              >
                Last checked: {lastChecked}
              </p>
            </div>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {metricsError && (
          <div
            style={{
              ...cardStyle,
              marginTop: "20px",
              border: "1px solid #ef4444",
            }}
          >
            <h3 style={{ color: "#f87171" }}>Monitoring Error</h3>
            <p>{metricsError}</p>
          </div>
        )}

        {/* BACKEND JSON */}
        <div style={{ ...cardStyle, marginTop: "20px" }}>
          <h3>Live API Response</h3>

          {systemMetrics ? (
            <pre
              style={{
                background: "#0b1020",
                padding: "15px",
                borderRadius: "8px",
                color: "#34d399",
                overflowX: "auto",
                fontSize: "13px",
              }}
            >
              {JSON.stringify(systemMetrics, null, 2)}
            </pre>
          ) : (
            <p style={{ color: "#f87171" }}>
              {metricsError ?? "Waiting for metrics API..."}
            </p>
          )}
        </div>

        {/* FOOTER */}
        <footer
          style={{
            textAlign: "center",
            color: "#6b7280",
            fontSize: "12px",
            marginTop: "30px",
          }}
        >
          CloudPilot | Self-Service Cloud Infrastructure & DevOps Platform
        </footer>
      </main>
    </div>
  );
}

export default App;
