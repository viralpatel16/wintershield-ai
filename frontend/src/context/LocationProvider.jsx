import { useState } from "react";

import { LocationContext } from "./locationContext";
import { DEFAULT_LOCATION } from "../constants/app";

export default function LocationProvider({ children }) {

  const [location, setLocation] = useState(DEFAULT_LOCATION);

  return (
    <LocationContext.Provider
      value={{
        location,
        setLocation
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}