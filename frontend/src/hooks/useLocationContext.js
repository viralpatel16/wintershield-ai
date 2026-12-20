import { useContext } from "react";

import { LocationContext } from "../context/locationContext";

export default function useLocationContext() {

  const context = useContext(LocationContext);

  if (!context) {
    throw new Error(
      "useLocationContext must be used inside LocationProvider"
    );
  }

  return context;
}