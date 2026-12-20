import { useState } from "react";

import {
  ChartNoAxesCombined,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  Clock
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell
} from "recharts";

import { ACTIVITIES } from "../constants/app";
import LocationSearch from "../components/common/LocationSearch";
import useLocationContext from "../hooks/useLocationContext";
import useDashboard from "../hooks/useDashboard";

const TOOLTIP_STYLE = {
  backgroundColor: "#111e31",
  border: "1px solid #334155",
  borderRadius: "12px",
  color: "#f8fafc"
};

function formatTime(value) {
  if (!value) return "Unavailable";

  return value.replace("T", " ").slice(5, 16);
}

function StatCard({ label, value, color = "#38bdf8" }) {
  return (
    <div className="glass-panel p-5">

      <p className="text-sm text-slate-400">
        {label}
      </p>

      <p
        className="mt-3 text-2xl font-bold"
        style={{ color }}
      >
        {value ?? "N/A"}
      </p>

    </div>
  );
}

function ChartPanel({ title, description, children }) {
  return (
    <div className="glass-panel p-5 sm:p-6">

      <h2 className="font-semibold text-white">
        {title}
      </h2>

      <p className="mt-2 text-xs text-slate-400">
        {description}
      </p>

      <div className="mt-6 h-80 min-w-0">
        {children}
      </div>

    </div>
  );
}

export default function ForecastAnalyticsPage() {

  const { location, setLocation } =
    useLocationContext();

  const [activity, setActivity] =
    useState("walking");

  const [forecastHours, setForecastHours] =
    useState(24);

  const {
    data,
    loading,
    error,
    refresh
  } = useDashboard(
    location,
    activity,
    forecastHours
  );

  const result = data?.recommendations;
  const stats = result?.statistics;

  const chartData =
    (result?.hourly_forecast || []).map((item) => ({
      time: formatTime(item.time),
      suitability: item.valid
        ? item.suitability_score
        : null,
      risk: item.valid
        ? item.environmental_risk_score
        : null
    }));

  const distribution = [
    {
      name: "Highly Suitable",
      hours: stats?.highly_suitable_hours ?? 0,
      color: "#22c55e"
    },
    {
      name: "With Caution",
      hours: stats?.suitable_with_caution_hours ?? 0,
      color: "#eab308"
    },
    {
      name: "Less Suitable",
      hours: stats?.less_suitable_hours ?? 0,
      color: "#f97316"
    },
    {
      name: "Not Recommended",
      hours: stats?.not_recommended_hours ?? 0,
      color: "#ef4444"
    }
  ];

  return (
    <section className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Forecast Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Explore hourly suitability and environmental risk trends.
          </p>

        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl
          border border-sky-500/20 bg-sky-500/10
          px-4 py-3 text-sm text-sky-400"
        >

          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {/* Filters */}

      <div className="glass-panel space-y-5 p-5">

        <h2 className="font-semibold text-white">
          Forecast Filters
        </h2>

        <LocationSearch
          selectedLocation={location}
          onSelect={setLocation}
        />

        <div className="grid gap-4 sm:grid-cols-2">

          <div>

            <label
              htmlFor="forecast-activity"
              className="mb-2 block text-sm text-slate-400"
            >
              Activity
            </label>

            <select
              id="forecast-activity"
              value={activity}
              onChange={(event) =>
                setActivity(event.target.value)
              }
              className="w-full rounded-xl border
              border-slate-700 bg-slate-900
              px-4 py-3 text-sm text-white"
            >

              {ACTIVITIES.map((item) => (

                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>

              ))}

            </select>

          </div>

          <div>

            <label
              htmlFor="forecast-duration"
              className="mb-2 block text-sm text-slate-400"
            >
              Forecast Duration
            </label>

            <select
              id="forecast-duration"
              value={forecastHours}
              onChange={(event) =>
                setForecastHours(Number(event.target.value))
              }
              className="w-full rounded-xl border
              border-slate-700 bg-slate-900
              px-4 py-3 text-sm text-white"
            >

              {[12, 24, 48].map((hours) => (

                <option key={hours} value={hours}>
                  {hours} Hours
                </option>

              ))}

            </select>

          </div>

        </div>

      </div>

      {/* Loading State */}

      {loading && (

        <div className="glass-panel flex min-h-72
          flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={38}
            className="animate-spin text-sky-400"
          />

          <p className="text-sm text-slate-400">
            Loading forecast analytics...
          </p>

        </div>

      )}

      {/* Error State */}

      {!loading && error && (

        <div className="glass-panel p-6">

          <AlertTriangle
            size={28}
            className="mb-3 text-red-400"
          />

          <h2 className="font-semibold text-red-400">
            Unable to load forecast
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error}
          </p>

          <button
            onClick={refresh}
            className="mt-4 rounded-lg bg-sky-500/10
            px-4 py-2 text-sky-400"
          >
            Try Again
          </button>

        </div>

      )}

      {/* Analytics Dashboard */}

      {!loading && !error && result && (

        <>

          {/* Forecast Information */}

          <div className="flex flex-wrap items-center
            gap-3 text-xs text-slate-400">

            <Clock size={16} />

            <span>
              Timezone: {result.timezone}
            </span>

            <span>
              · {result.forecast_records_available} forecast hours
            </span>

            <span>
              · {result.invalid_records ?? 0} invalid records
            </span>

          </div>

          {/* Summary Statistics */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              label="Average Suitability"
              value={
                stats?.average_suitability == null
                  ? "N/A"
                  : `${stats.average_suitability}/100`
              }
            />

            <StatCard
              label="Best Recommended Score"
              value={
                result.best_hour?.suitability_score == null
                  ? "Unavailable"
                  : `${result.best_hour.suitability_score}/100`
              }
              color="#22c55e"
            />

            <StatCard
              label="Highly Suitable Hours"
              value={stats?.highly_suitable_hours}
              color="#22c55e"
            />

            <StatCard
              label="Valid Forecast Hours"
              value={result.valid_records}
            />

          </div>

          {result.valid_records > 0 ? (

            <>

              {/* Suitability Area Chart */}

              <ChartPanel
                title="Hourly Activity Suitability"
                description="Higher scores indicate relatively favourable environmental conditions."
              >

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart data={chartData}>

                    <defs>

                      <linearGradient
                        id="suitabilityGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#0ea5e9"
                          stopOpacity={0.4}
                        />

                        <stop
                          offset="100%"
                          stopColor="#0ea5e9"
                          stopOpacity={0}
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#263449"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="time"
                      stroke="#94a3b8"
                      fontSize={11}
                      minTickGap={35}
                    />

                    <YAxis
                      domain={[0, 100]}
                      stroke="#94a3b8"
                      fontSize={11}
                      width={35}
                    />

                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{ color: "#cbd5e1" }}
                    />

                    <ReferenceLine
                      y={80}
                      stroke="#22c55e"
                      strokeDasharray="5 5"
                    />

                    <ReferenceLine
                      y={60}
                      stroke="#eab308"
                      strokeDasharray="5 5"
                    />

                    <Area
                      type="linear"
                      dataKey="suitability"
                      name="Suitability Score"
                      stroke="#38bdf8"
                      strokeWidth={3}
                      fill="url(#suitabilityGradient)"
                      connectNulls={false}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </ChartPanel>

              {/* Environmental Risk Line Chart */}

              <ChartPanel
                title="Environmental Risk Trend"
                description="Lower scores indicate lower modeled environmental risk."
              >

                <ResponsiveContainer width="100%" height="100%">

                  <LineChart data={chartData}>

                    <CartesianGrid
                      stroke="#263449"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="time"
                      stroke="#94a3b8"
                      fontSize={11}
                      minTickGap={35}
                    />

                    <YAxis
                      domain={[0, 100]}
                      stroke="#94a3b8"
                      fontSize={11}
                      width={35}
                    />

                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{ color: "#cbd5e1" }}
                    />

                    <ReferenceLine
                      y={40}
                      stroke="#f97316"
                      strokeDasharray="5 5"
                    />

                    <ReferenceLine
                      y={60}
                      stroke="#ef4444"
                      strokeDasharray="5 5"
                    />

                    <Line
                      type="linear"
                      dataKey="risk"
                      name="Environmental Risk"
                      stroke="#f97316"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5 }}
                      connectNulls={false}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </ChartPanel>

              {/* Category Distribution */}

              <ChartPanel
                title="Suitability Category Distribution"
                description="Number of valid forecast hours in each suitability category."
              >

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={distribution}
                    layout="vertical"
                    margin={{ left: 15, right: 20 }}
                  >

                    <CartesianGrid
                      stroke="#263449"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      stroke="#94a3b8"
                      fontSize={11}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      stroke="#94a3b8"
                      fontSize={11}
                    />

                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{ color: "#cbd5e1" }}
                    />

                    <Bar
                      dataKey="hours"
                      name="Forecast Hours"
                      radius={[0, 6, 6, 0]}
                      barSize={25}
                    >

                      {distribution.map((item) => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              </ChartPanel>

            </>

          ) : (

            <div className="glass-panel p-6 text-sm text-slate-400">
              No valid forecast records available for visualization.
            </div>

          )}

          {/* Forecast Insights */}

          <div className="glass-panel p-6">

            <div className="flex items-center gap-3">

              <ChartNoAxesCombined
                size={23}
                className="text-sky-400"
              />

              <h2 className="font-semibold text-white">
                Forecast Insights
              </h2>

            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">

              {[
                {
                  label: "Selected Activity",
                  value: activity
                },
                {
                  label: "Best Upcoming Hour",
                  value: result.best_hour?.time
                    ?.replace("T", " ")
                },
                {
                  label: "Maximum Suitability",
                  value: stats?.maximum_suitability
                },
                {
                  label: "Minimum Suitability",
                  value: stats?.minimum_suitability
                },
                {
                  label: "Recommendation Type",
                  value: result.recommendation_type
                    ?.replaceAll("_", " ")
                },
                {
                  label: "Forecast Timezone",
                  value: result.timezone
                }
              ].map((item) => (

                <div
                  key={item.label}
                  className="rounded-xl bg-slate-900/70 p-4"
                >

                  <p className="text-xs text-slate-400">
                    {item.label}
                  </p>

                  <p className="mt-2 break-words text-sm
                    font-semibold capitalize text-white">
                    {item.value ?? "Unavailable"}
                  </p>

                </div>

              ))}

            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-400">
              {result.message}
            </p>

          </div>

          {/* Disclaimer */}

          <div className="flex items-start gap-3 rounded-xl
            border border-amber-500/20 bg-amber-500/5 p-4">

            <AlertTriangle
              size={19}
              className="shrink-0 text-amber-400"
            />

            <p className="text-xs leading-relaxed text-slate-400">
              {result.disclaimer}
              {" "}Charts represent forecast-based heuristic
              scores, not measured safety probabilities.
              Daylight and local hazards are not fully assessed.
            </p>

          </div>

        </>

      )}

    </section>
  );
}