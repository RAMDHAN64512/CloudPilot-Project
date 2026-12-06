export interface SystemMetrics {
  status: string;
  metrics: {
    cpu: {
      usage_percent: number;
    };
    memory: {
      total_gb: number;
      used_gb: number;
      usage_percent: number;
    };
    disk: {
      total_gb: number;
      used_gb: number;
      usage_percent: number;
    };
  };
}

const API_BASE_URL = "http://localhost:8000";

export async function getSystemMetrics(): Promise<SystemMetrics> {
  const response = await fetch(`${API_BASE_URL}/system/metrics`);

  if (!response.ok) {
    throw new Error(`Monitoring API failed: ${response.status}`);
  }

  return response.json();
}
