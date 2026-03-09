import apiClient from "./client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  message?: string;
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

export interface CodeSubmissionRequest {
  language: string;
  code: string;
}

export interface CodeSubmissionResponse {
  message: string;
  submissionId?: string;
}

export const authApi = {

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post("/api/users/login", data);

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }

    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post("/api/users/register", data);
    return response.data;
  },

  logout: async (): Promise<AuthResponse> => {
    const token = localStorage.getItem("token");

    const response = await apiClient.post(
      "/api/users/logout",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    localStorage.removeItem("token");

    return response.data;
  },

  submitCode: async (
    data: CodeSubmissionRequest
  ): Promise<CodeSubmissionResponse> => {

    const token = localStorage.getItem("token");

    const response = await apiClient.post(
      "/api/users/submit-code",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },
};

export default authApi;