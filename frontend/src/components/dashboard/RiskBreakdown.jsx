import {
  ChartNoAxesCombined,
  Info,
  AlertTriangle
} from "lucide-react";

const FACTORS = [
  {
    key: "air_quality",
    label: "Air Quality",
    weight: 35
  },
  {
    key: "visibility",
    label: "Visibility",
    weight: 25
  },
  {
    key: "temperature",
    label: "Temperature",
    weight: 15
  },
  {
    key: "wind",
    label: "Wind Speed",
    weight: 10
  },
  {
    key: "precipitation",
    label: "Precipitation",
    weight: 10
  },
  {
    key: "humidity",
    label: "Humidity",
    weight: 5
  }
];

function getRiskColor(score) {
  if (score == null) return "#94a3b8";
  if (score < 20) return "#22c55e";
  if (score < 40) return "#eab308";
  if (score < 60) return "#f97316";
  if (score < 80) return "#ef4444";
  return "#dc2626";
}

function formatNumber(value) {
  return Number.isFinite(value)
    ? Number(value.toFixed(2))
    : "N/A";
}

export default function RiskBreakdown({ risk }) {

  if (!risk?.valid) {
    return (
      <div className="glass-panel p-6">
        <h2 className="font-semibold text-white">
          Risk Factor Analysis
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          Insufficient environmental data for risk analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6">

      <div className="flex items-center gap-3">

        <ChartNoAxesCombined
          size={23}
          className="text-sky-400"
        />

        <h2 className="font-semibold text-white">
          Risk Factor Analysis
        </h2>

      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        Understand how individual environmental factors
        contribute to the overall forecast risk score.
      </p>

      <div className="mt-6 space-y-6">

        {FACTORS.map((factor) => {

          const score =
            risk.factor_scores?.[factor.key];

          const contribution =
            risk.weighted_contributions?.[factor.key];

          const color = getRiskColor(score);

          return (
            <div key={factor.key}>

              <div className="mb-2 flex flex-wrap
                items-center justify-between gap-2">

                <div>

                  <p className="text-sm font-medium text-white">
                    {factor.label}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Model weight: {factor.weight}%
                  </p>

                </div>

                <div className="text-right">

                  <p
                    className="text-sm font-bold"
                    style={{ color }}
                  >
                    {formatNumber(score)}
                    {score != null ? "/100" : ""}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Contribution: {formatNumber(contribution)}
                  </p>

                </div>

              </div>

              <div className="h-2.5 overflow-hidden
                rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full
                  transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, score ?? 0)
                    )}%`,
                    backgroundColor: color
                  }}
                />

              </div>

            </div>
          );

        })}

      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">

        <div className="rounded-xl bg-slate-900/70 p-4">

          <p className="text-xs text-slate-400">
            Weighted Score
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {formatNumber(risk.weighted_score)}
          </p>

        </div>

        <div className="rounded-xl bg-slate-900/70 p-4">

          <p className="text-xs text-slate-400">
            Final Risk Score
          </p>

          <p
            className="mt-2 text-2xl font-bold"
            style={{ color: risk.color }}
          >
            {formatNumber(risk.risk_score)}
          </p>

        </div>

        <div className="rounded-xl bg-slate-900/70 p-4">

          <p className="text-xs text-slate-400">
            Hazard Override
          </p>

          <p className="mt-2 text-sm font-semibold text-white">
            {risk.override_applied
              ? "Applied"
              : "Not applied"}
          </p>

        </div>

      </div>

      {risk.warnings?.length > 0 && (

        <div className="mt-5 rounded-xl border
          border-amber-500/20 bg-amber-500/5 p-4">

          <div className="flex items-center gap-2">

            <AlertTriangle
              size={18}
              className="text-amber-400"
            />

            <h3 className="text-sm font-semibold text-amber-400">
              Environmental Warnings
            </h3>

          </div>

          <ul className="mt-3 space-y-2">

            {risk.warnings.map((warning, index) => (

              <li
                key={index}
                className="text-xs leading-relaxed text-slate-400"
              >
                • {warning}
              </li>

            ))}

          </ul>

        </div>

      )}

      <div className="mt-5 flex items-start gap-3
        rounded-xl border border-sky-500/15
        bg-sky-500/5 p-4">

        <Info
          size={19}
          className="shrink-0 text-sky-400"
        />

        <div>

          <p className="text-sm font-medium text-sky-400">
            How is risk calculated?
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Each environmental factor receives a risk score
            between 0 and 100. These scores are multiplied
            by their assigned weights and added together.
            Hazard overrides may increase the final score
            when severe environmental conditions are detected.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            This is a heuristic decision-support model,
            not a scientifically validated safety prediction.
          </p>

        </div>

      </div>

    </div>
  );
}