import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App";

export const PAGE_ARCHIVES = [
  { years: "2025 – 2026", url: "https://jinkijung.github.io/v2025/" },
  { years: "2021 – 2024", url: "https://jinkijung.github.io/v2021/" },
  { years: "2018 – 2020", url: "https://jinkijung.github.io/v2018/" },
];

export const PAGE_SLIDES = [
  {
    label: "Intro",
    title: "Oddly Creative Builder",
    body: "I like being a beginner. I like shipping even more. Somewhere between the two, I build expertise.",
  },
  {
    label: "Work",
    title: "Projects & Research",
    body: "From real-time mobile AR tracking to VR training with Tasc. My research spans augmented reality, reusable training scenarios, and simulations that explore how to keep AR users safe.",
  },
];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
