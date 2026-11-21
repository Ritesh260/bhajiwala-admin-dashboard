// import axios from "axios";

// const api = axios.create({
  // baseURL: "http://localhost:5000/api",
  // baseURL: "https://bhajiwala-backend.onrender.com/api",
// });

// export default api;




import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      // Admin login ke time localStorage mein jo token key save hoti hai,
      // wahi key yahan use honi chahiye.
      const token = localStorage.getItem("adminToken");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
