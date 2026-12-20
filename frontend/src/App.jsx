import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";

import OverviewPage from "./pages/OverviewPage";
import ActivityPlannerPage from "./pages/ActivityPlannerPage";
import ForecastAnalyticsPage from "./pages/ForecastAnalyticsPage";
import CompareLocationsPage from "./pages/CompareLocationsPage";
import MethodologyPage from "./pages/MethodologyPage";
import AIAssistantPage from "./pages/AIAssistantPage";

import LocationProvider from "./context/LocationProvider";

export default function App() {
  return (
    <LocationProvider>
      <BrowserRouter>
        <Routes>

          <Route element={<MainLayout />}>

            <Route
              index
              element={<OverviewPage />}
            />

            <Route
              path="/activities"
              element={<ActivityPlannerPage />}
            />

            <Route
              path="/forecast"
              element={<ForecastAnalyticsPage />}
            />

            <Route
              path="/compare"
              element={<CompareLocationsPage />}
            />

            <Route
              path="/assistant"
              element={<AIAssistantPage />}
            />

            <Route
              path="/methodology"
              element={<MethodologyPage />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>

        </Routes>
      </BrowserRouter>
    </LocationProvider>
  );
}