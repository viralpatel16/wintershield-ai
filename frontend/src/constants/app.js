import {
  LayoutDashboard,
  Activity,
  ChartNoAxesCombined,
  GitCompare,
  Bot,
  ShieldCheck,
  Footprints,
  Bike,
  Trophy,
  Car
} from "lucide-react";

export const APP_NAME = "WinterShield AI";

export const TEAM_NAME = "WinterByte";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api/v1";

export const DEFAULT_LOCATION = {
  id: 1253573,
  name: "Vadodara",
  state: "Gujarat",
  country: "India",
  latitude: 22.29941,
  longitude: 73.20812,
  timezone: "Asia/Kolkata"
};

export const NAVIGATION = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard
  },
  {
    name: "Activity Planner",
    path: "/activities",
    icon: Activity
  },
  {
    name: "Forecast Analytics",
    path: "/forecast",
    icon: ChartNoAxesCombined
  },
  {
    name: "Compare Locations",
    path: "/compare",
    icon: GitCompare
  },
  {
    name: "AI Assistant",
    path: "/assistant",
    icon: Bot
  },
  {
    name: "Methodology",
    path: "/methodology",
    icon: ShieldCheck
  }
];

export const ACTIVITIES = [
  {
    id: "walking",
    name: "Walking",
    icon: Footprints
  },
  {
    id: "running",
    name: "Running",
    icon: Activity
  },
  {
    id: "cycling",
    name: "Cycling",
    icon: Bike
  },
  {
    id: "cricket",
    name: "Cricket",
    icon: Trophy
  },
  {
    id: "travel",
    name: "Travel",
    icon: Car
  }
];