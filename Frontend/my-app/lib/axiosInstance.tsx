import axios from "axios";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
   withCredentials: true,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});


// 👉 Request interceptor (attach token)
axiosInstance.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

// 👉 Response interceptor (global error handling)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Unauthorized – redirect to login");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
