import { Navigate, Route, Routes } from "react-router-dom";
import { AboutPage } from "@/pages/AboutPage";
import { AssistHubPage } from "@/pages/AssistHubPage";
import { CommunityPage } from "@/pages/CommunityPage";
import { FacilitiesPage } from "@/pages/FacilitiesPage";
import { FacilityDetailPage } from "@/pages/FacilityDetailPage";
import { HomePage } from "@/pages/HomePage";
import { InstitutionsPage } from "@/pages/InstitutionsPage";
import { IntelligencePage } from "@/pages/IntelligencePage";
import { MapPage } from "@/pages/MapPage";
import { NavigatePage } from "@/pages/NavigatePage";
import { OpenDataPage } from "@/pages/OpenDataPage";
import { ReadPage } from "@/pages/ReadPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SignLanguagePage } from "@/pages/SignLanguagePage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/assist" element={<AssistHubPage />} />
      <Route path="/facilities" element={<FacilitiesPage />} />
      <Route path="/facilities/:facilityId" element={<FacilityDetailPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/institutions" element={<InstitutionsPage />} />
      <Route path="/intelligence" element={<IntelligencePage />} />
      <Route path="/data" element={<OpenDataPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/vision" element={<Navigate to="/navigate" replace />} />
      <Route path="/read" element={<ReadPage />} />
      <Route path="/navigate" element={<NavigatePage />} />
      <Route path="/sign" element={<SignLanguagePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/communicate" element={<Navigate to="/sign" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
