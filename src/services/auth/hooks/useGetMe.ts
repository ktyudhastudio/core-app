import axiosInstance from "@lib/axios-instance";
import type { ApiResponse, User } from "../interfaces/auth.type";

export const getMe = () => axiosInstance({ withToken: true }).get<ApiResponse<User>>("/auth/me");
