import axios from "axios";
import { BASE_URL } from "../common/constants";

export const requester = axios.create({
  baseURL: BASE_URL,
});

requester.interceptors.request.use((config) => {
  return config;
});
