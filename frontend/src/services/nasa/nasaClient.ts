import axios from "axios";

export const NASA_API_KEY = import.meta.env.VITE_NASA_API_KEY ?? "DEMO_KEY";

export const nasaApiClient = axios.create({
    baseURL: "https://api.nasa.gov",
    timeout: 10000,
});

export const nasaImageLibraryClient = axios.create({
    baseURL: "https://images-api.nasa.gov",
    timeout: 10000,
});
