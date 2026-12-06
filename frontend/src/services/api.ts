
const API_BASE_URL = "http://localhost:8000";

export interface HealthResponse {
  status: string;
  service: string;
  message: string;
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}
