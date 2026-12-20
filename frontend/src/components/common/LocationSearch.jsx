import { useEffect, useState } from "react";

import {
  Search,
  MapPin,
  LoaderCircle,
  X
} from "lucide-react";

import {
  searchLocations
} from "../../services/environmentService";

import {
  getErrorMessage
} from "../../services/api";

export default function LocationSearch({
  selectedLocation,
  onSelect
}) {

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {

    if (!open || query.trim().length < 2) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {

      setLoading(true);
      setError(null);

      try {

        const data = await searchLocations(
          query.trim(),
          8,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResults(data || []);
        }

      } catch (error) {

        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
          setResults([]);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [query, open]);

  function handleChange(event) {

    const value = event.target.value;

    setQuery(value);
    setResults([]);
    setError(null);
    setLoading(value.trim().length >= 2);
    setOpen(true);
  }

  function handleSelect(location) {

    onSelect(location);

    setQuery("");
    setResults([]);
    setError(null);
    setLoading(false);
    setOpen(false);
  }

  function closeSearch() {

    setOpen(false);
    setQuery("");
    setResults([]);
    setError(null);
    setLoading(false);
  }

  return (
    <div className="relative w-full sm:max-w-md">

      <div className="flex items-center gap-3
        rounded-xl border border-slate-700
        bg-[#111e31] px-4 py-3
        focus-within:border-sky-500">

        <Search
          size={19}
          className="shrink-0 text-sky-400"
        />

        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              closeSearch();
            }
          }}
          placeholder={
            selectedLocation
              ? `${selectedLocation.name}, ${selectedLocation.state || selectedLocation.country || ""}`
              : "Search Indian city..."
          }
          aria-label="Search Indian city"
          autoComplete="off"
          className="w-full bg-transparent
          text-sm text-white outline-none
          placeholder:text-slate-400"
        />

        {open && (
          <button
            onClick={closeSearch}
            aria-label="Close search"
            className="text-slate-400 hover:text-white"
          >
            <X size={17} />
          </button>
        )}

      </div>

      {open && (
        <div className="absolute left-0 right-0
          top-full z-40 mt-2 max-h-80
          overflow-y-auto rounded-xl
          border border-slate-700
          bg-[#111e31] shadow-2xl">

          {query.trim().length < 2 && (
            <p className="p-4 text-sm text-slate-400">
              Enter at least 2 characters to search.
            </p>
          )}

          {loading && (
            <div className="flex items-center
              gap-3 p-4 text-sm text-slate-400">

              <LoaderCircle
                size={18}
                className="animate-spin text-sky-400"
              />

              Searching locations...

            </div>
          )}

          {!loading && error && (
            <p className="p-4 text-sm text-red-400">
              {error}
            </p>
          )}

          {!loading &&
            !error &&
            query.trim().length >= 2 &&
            results.length === 0 && (

              <p className="p-4 text-sm text-slate-400">
                No matching locations found.
              </p>

          )}

          {!loading && !error && results.map((item) => (

            <button
              key={item.id}
              onClick={() => handleSelect(item)}
              className="flex w-full items-center
              gap-3 border-b border-slate-800
              px-4 py-3 text-left
              last:border-b-0 hover:bg-slate-800"
            >

              <MapPin
                size={19}
                className="shrink-0 text-sky-400"
              />

              <div className="min-w-0 flex-1">

                <p className="font-medium text-white">
                  {item.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {[item.district, item.state, item.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>

              </div>

            </button>

          ))}

        </div>
      )}

    </div>
  );
}