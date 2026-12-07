import axios from "axios";

// Vite exposes every VITE_* value in the browser bundle. Do not place a
// private NASA API key here; production use should proxy NASA requests through
// a server-side endpoint that keeps its key private.
export const NASA_API_KEY = "DEMO_KEY";

export const nasaApiClient = axios.create({
    baseURL: "https://api.nasa.gov",
    timeout: 10000,
});

export const nasaImageLibraryClient = axios.create({
    baseURL: "https://images-api.nasa.gov",
    timeout: 10000,
});
