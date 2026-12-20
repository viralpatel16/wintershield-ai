import {
  RefreshCw,
  AlertTriangle,
  LoaderCircle,
  Thermometer,
  Sun,
  Wind,
  Droplets,
  Eye,
  ShieldCheck,
  Database,
  MapPin,
  Clock,
  Activity
} from "lucide-react";

import LocationSearch from "../components/common/LocationSearch";
import useLocationContext from "../hooks/useLocationContext";
import useDashboard from "../hooks/useDashboard";
import RiskBreakdown from "../components/dashboard/RiskBreakdown";

function formatValue(value, unit = "") {
  return value == null ? "N/A" : `${value}${unit}`;
}

function formatTime(value) {
  return value ? value.replace("T", " ") : "Unavailable";
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "#38bdf8"
}) {
  return (
    <div className="glass-panel p-5 transition-colors hover:border-slate-600">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div
          className="rounded-xl p-3"
          style={{
            color,
            backgroundColor: `${color}15`
          }}
        >
          <Icon size={22} />
        </div>

      </div>

      <h2
        className="mt-4 text-3xl font-bold"
        style={{ color }}
      >
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {subtitle}
      </p>

    </div>
  );
}

function RiskGauge({ risk }) {

  const score = risk?.risk_score;

  const color = risk?.color || "#94a3b8";

  const progress =
    score == null ? 0 : Math.max(0, Math.min(100, score));

  return (
    <div className="glass-panel p-6">

      <div className="flex items-center gap-3">

        <ShieldCheck
          size={22}
          className="text-sky-400"
        />

        <h2 className="font-semibold text-white">
          Environmental Risk
        </h2>

      </div>

      <svg
        viewBox="0 0 240 150"
        className="mx-auto mt-6 w-full max-w-72"
        role="img"
        aria-label={`Environmental risk: ${score ?? "Unknown"} out of 100`}
      >

        <path
          d="M 25 120 A 95 95 0 0 1 215 120"
          fill="none"
          stroke="#263449"
          strokeWidth="16"
          strokeLinecap="round"
        />

        <path
          d="M 25 120 A 95 95 0 0 1 215 120"
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${progress} 100`}
          opacity={progress === 0 ? 0 : 1}
        />

        <text
          x="120"
          y="95"
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="34"
          fontWeight="bold"
        >
          {score ?? "N/A"}
        </text>

        <text
          x="120"
          y="118"
          textAnchor="middle"
          fill={color}
          fontSize="14"
        >
          {risk?.risk_level || "Unknown"}
        </text>

        <text
          x="120"
          y="143"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11"
        >
          Risk score out of 100
        </text>

      </svg>

      <div className="mt-5 rounded-xl bg-slate-900/70 p-4">

        <p className="text-xs text-slate-500">
          Dominant risk factor
        </p>

        <p className="mt-1 font-medium capitalize text-white">
          {risk?.dominant_weighted_factor
            ?.replaceAll("_", " ") || "Unavailable"}
        </p>

      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Based on the next available hourly forecast.
        Lower scores indicate lower modeled environmental risk.
      </p>

    </div>
  );
}

function AirQualityCard({ conditions }) {

  const aqi = conditions?.aqi;

  const color = aqi?.color || "#94a3b8";

  return (
    <div className="glass-panel p-6">

      <div className="flex items-center gap-3">

        <Wind size={22} className="text-sky-400" />

        <h2 className="font-semibold text-white">
          Air Quality Index
        </h2>

      </div>

      <div className="mt-6 flex items-end gap-3">

        <span
          className="text-5xl font-bold"
          style={{ color }}
        >
          {aqi?.aqi ?? "N/A"}
        </span>

        <span className="pb-1 text-sm text-slate-400">
          US AQI
        </span>

      </div>

      <p
        className="mt-3 font-medium"
        style={{ color }}
      >
        {aqi?.category || "Unknown"}
      </p>

      <div className="mt-5 flex gap-1">

        {[
          "#22c55e",
          "#eab308",
          "#f97316",
          "#ef4444",
          "#a855f7",
          "#881337"
        ].map((item) => (

          <div
            key={item}
            className="h-2 flex-1 rounded-full"
            style={{ backgroundColor: item }}
          />

        ))}

      </div>

      <div className="mt-2 flex justify-between text-[10px] text-slate-500">
        <span>Good</span>
        <span>Hazardous</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-slate-900/70 p-4">

          <p className="text-xs text-slate-400">
            PM2.5
          </p>

          <p className="mt-2 text-xl font-semibold text-white">
            {conditions?.pm2_5 ?? "N/A"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            µg/m³
          </p>

        </div>

        <div className="rounded-xl bg-slate-900/70 p-4">

          <p className="text-xs text-slate-400">
            PM10
          </p>

          <p className="mt-2 text-xl font-semibold text-white">
            {conditions?.pm10 ?? "N/A"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            µg/m³
          </p>

        </div>

      </div>

      <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/40 p-4">

        <p className="text-xs leading-relaxed text-slate-400">
          {aqi?.recommendation || "Air quality guidance unavailable."}
        </p>

      </div>

    </div>
  );
}

function ActivityRankings({ activities = [] }) {

  return (
    <div className="glass-panel p-6">

      <div className="flex items-center gap-3">

        <Activity size={22} className="text-sky-400" />

        <h2 className="font-semibold text-white">
          Activity Suitability
        </h2>

      </div>

      <p className="mt-2 text-xs text-slate-500">
        Activity rankings for the next forecast hour.
      </p>

      <div className="mt-6 space-y-6">

        {activities.map((item) => {

          const score = item.suitability_score;

          const color = item.color || "#94a3b8";

          return (
            <div key={item.activity}>

              <div className="mb-2 flex items-center justify-between gap-3">

                <span className="text-sm font-medium capitalize text-white">
                  {item.activity}
                </span>

                <span
                  className="text-sm font-bold"
                  style={{ color }}
                >
                  {score == null ? "N/A" : `${score}/100`}
                </span>

              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(0, Math.min(100, score ?? 0))}%`,
                    backgroundColor: color
                  }}
                />

              </div>

              <p
                className="mt-2 text-xs"
                style={{ color }}
              >
                {item.suitability_level || "Unknown"}
              </p>

              {item.warnings?.length > 0 && (
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {item.warnings.join(" ")}
                </p>
              )}

            </div>
          );

        })}

        {activities.length === 0 && (
          <p className="text-sm text-slate-400">
            No activity rankings available.
          </p>
        )}

      </div>

    </div>
  );
}

function DataQualityCard({ data }) {

  const quality = data?.data_quality;

  const metrics = [
    {
      label: "Data source",
      value: data?.metadata?.source || "Unknown"
    },
    {
      label: "Data completeness",
      value: formatValue(
        quality?.data_completeness_percent,
        "%"
      )
    },
    {
      label: "Weather records",
      value: quality?.weather_records ?? "N/A"
    },
    {
      label: "Air quality records",
      value: quality?.air_quality_records ?? "N/A"
    },
    {
      label: "Matched records",
      value: quality?.matched_records ?? "N/A"
    },
    {
      label: "Incomplete records",
      value: quality?.incomplete_records ?? "N/A"
    },
    {
      label: "Forecast timezone",
      value: data?.location?.timezone || "Unknown"
    },
    {
      label: "Data fetched",
      value: data?.metadata?.fetched_at
        ? new Date(data.metadata.fetched_at).toLocaleString()
        : "Unavailable"
    }
  ];

  return (
    <div className="glass-panel p-6">

      <div className="flex items-center gap-3">

        <Database size={22} className="text-sky-400" />

        <h2 className="font-semibold text-white">
          Data Quality & Freshness
        </h2>

      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

        {metrics.map((item) => (

          <div
            key={item.label}
            className="rounded-xl bg-slate-900/70 p-4"
          >

            <p className="text-xs text-slate-500">
              {item.label}
            </p>

            <p className="mt-2 break-words text-sm font-semibold text-white">
              {item.value}
            </p>

          </div>

        ))}

      </div>

      <p className="mt-4 text-xs text-slate-500">
        Completeness measures available required data fields,
        not forecast accuracy.
      </p>

    </div>
  );
}

export default function OverviewPage() {

  const { location, setLocation } =
    useLocationContext();

  const {
    data,
    loading,
    error,
    lastUpdated,
    refresh
  } = useDashboard(location);

  const conditions = data?.current_conditions;

  const snapshot = data?.forecast_snapshot;

  return (
    <section className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Environmental Overview
          </h1>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-400">

            <MapPin
              size={15}
              className="text-sky-400"
            />

            {[location.name, location.state, location.country]
              .filter(Boolean)
              .join(", ")}

          </div>

        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl
          border border-sky-500/20 bg-sky-500/10
          px-4 py-3 text-sm font-medium text-sky-400
          hover:bg-sky-500/20"
        >

          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {/* Location Search */}

      <LocationSearch
        selectedLocation={location}
        onSelect={setLocation}
      />

      {/* Loading State */}

      {loading && (

        <div className="glass-panel flex min-h-96 flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={42}
            className="animate-spin text-sky-400"
          />

          <p className="font-medium text-white">
            Loading environmental intelligence
          </p>

          <p className="text-sm text-slate-400">
            Fetching weather and air quality forecasts...
          </p>

        </div>

      )}

      {/* Error State */}

      {!loading && error && (

        <div className="glass-panel p-6">

          <AlertTriangle
            size={32}
            className="mb-4 text-red-400"
          />

          <h2 className="font-semibold text-red-400">
            Unable to load environmental data
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error}
          </p>

          <button
            onClick={refresh}
            className="mt-5 rounded-xl bg-sky-500/10 px-5 py-3 text-sm text-sky-400"
          >
            Try Again
          </button>

        </div>

      )}

      {/* Live Dashboard */}

      {!loading && data && (

        <>

          {/* Connection and Freshness */}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3">

            <div className="flex items-center gap-2">

              <span className="h-2 w-2 rounded-full bg-green-400" />

              <span className="text-xs font-medium text-green-400">
                Data received successfully
              </span>

              <span className="text-xs text-slate-500">
                · {data.metadata?.source}
              </span>

            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">

              <Clock size={14} />

              Last received: {lastUpdated?.toLocaleTimeString()}

            </div>

          </div>

          {/* Environmental KPI Cards */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <MetricCard
              title="Temperature"
              value={formatValue(conditions?.temperature, "°C")}
              subtitle="Current temperature estimate"
              icon={Thermometer}
            />

            <MetricCard
              title="Feels Like"
              value={formatValue(conditions?.apparent_temperature, "°C")}
              subtitle="Apparent temperature"
              icon={Sun}
              color="#fbbf24"
            />

            <MetricCard
              title="Air Quality"
              value={formatValue(conditions?.aqi?.aqi)}
              subtitle={conditions?.aqi?.category || "US AQI"}
              icon={Wind}
              color={conditions?.aqi?.color || "#94a3b8"}
            />

            <MetricCard
              title="Humidity"
              value={formatValue(conditions?.humidity, "%")}
              subtitle="Relative humidity"
              icon={Droplets}
            />

            <MetricCard
              title="Wind Speed"
              value={formatValue(conditions?.wind_speed, " km/h")}
              subtitle="Current wind speed estimate"
              icon={Wind}
              color="#818cf8"
            />

            <MetricCard
              title="Visibility"
              value={formatValue(snapshot?.visibility_km, " km")}
              subtitle="Next hourly forecast"
              icon={Eye}
              color="#2dd4bf"
            />

          </div>

          {/* Forecast Timestamp */}

          <div className="flex items-center gap-2 text-xs text-slate-400">

            <Clock size={15} />

            Forecast snapshot: {formatTime(snapshot?.time)}
            {" · "}
            {data.location?.timezone}

          </div>

          {/* Risk and Air Quality */}

          <div className="grid gap-5 xl:grid-cols-2">

            <RiskGauge
              risk={data.environmental_risk}
            />

            <AirQualityCard
              conditions={conditions}
            />

          </div>
                    {/* Risk and Air Quality */}

          <div className="grid gap-5 xl:grid-cols-2">

            <RiskGauge
              risk={data.environmental_risk}
            />

            <AirQualityCard
              conditions={conditions}
            />

          </div>

          {/* Detailed Risk Breakdown */}

          <RiskBreakdown
            risk={data.environmental_risk}
          />
          
          {/* Activity Rankings */}

          <ActivityRankings
            activities={data.activity_rankings}
          />

          {/* Data Quality */}

          <DataQualityCard data={data} />

          {/* Disclaimer */}

          <div className="flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">

            <AlertTriangle
              size={19}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <p className="text-xs leading-relaxed text-slate-400">

              {data.disclaimer}

              {" "}Suitability scores are heuristic estimates,
              not probabilities of safety. Follow official
              weather and air quality advisories.

            </p>

          </div>

        </>

      )}

    </section>
  );
}