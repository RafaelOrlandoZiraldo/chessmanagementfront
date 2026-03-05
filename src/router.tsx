// src/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { TournamentsPage } from "./pages/TournamentsPage";
import { TournamentDetailPage } from "./pages/TournamentDetailPage";

export const router = createBrowserRouter([
  { path: "/", element: <TournamentsPage /> },
  { path: "/tournaments/:id", element: <TournamentDetailPage /> },
]);