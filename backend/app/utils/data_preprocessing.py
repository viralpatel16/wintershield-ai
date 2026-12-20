import pandas as pd
import numpy as np


WEATHER_COLUMNS = [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "dew_point_2m",
    "visibility",
    "precipitation_probability",
    "precipitation",
    "weather_code",
    "wind_speed_10m",
    "wind_gusts_10m"
]

AIR_QUALITY_COLUMNS = [
    "us_aqi",
    "pm2_5",
    "pm10",
    "carbon_monoxide",
    "nitrogen_dioxide",
    "sulphur_dioxide",
    "ozone",
    "dust"
]


def prepare_dataframe(data: dict, columns: list) -> pd.DataFrame:

    if not data.get("time"):
        raise ValueError("Hourly timestamps are missing.")

    df = pd.DataFrame(data)

    df["time"] = pd.to_datetime(
        df["time"],
        errors="coerce"
    )

    df = df.dropna(subset=["time"])

    df = df.drop_duplicates(
        subset=["time"],
        keep="last"
    )

    for column in columns:

        if column not in df.columns:
            df[column] = np.nan

        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    df = df.replace([np.inf, -np.inf], np.nan)

    return df[["time"] + columns].sort_values("time")


def validate_ranges(df: pd.DataFrame) -> pd.DataFrame:

    ranges = {
        "temperature_2m": (-100, 70),
        "apparent_temperature": (-120, 100),
        "relative_humidity_2m": (0, 100),
        "precipitation_probability": (0, 100),
        "visibility": (0, None),
        "precipitation": (0, None),
        "wind_speed_10m": (0, None),
        "wind_gusts_10m": (0, None),
        "us_aqi": (0, None),
        "pm2_5": (0, None),
        "pm10": (0, None),
        "carbon_monoxide": (0, None),
        "nitrogen_dioxide": (0, None),
        "sulphur_dioxide": (0, None),
        "ozone": (0, None),
        "dust": (0, None)
    }

    for column, (minimum, maximum) in ranges.items():

        if column not in df.columns:
            continue

        invalid = df[column] < minimum

        if maximum is not None:
            invalid = invalid | (df[column] > maximum)

        df.loc[invalid, column] = np.nan

    return df


def preprocess_environment_data(data: dict):

    weather_df = prepare_dataframe(
        data["weather"]["hourly"],
        WEATHER_COLUMNS
    )

    air_quality_df = prepare_dataframe(
        data["air_quality"]["hourly"],
        AIR_QUALITY_COLUMNS
    )

    # Combine using timestamps, not row positions
    merged_df = pd.merge(
        weather_df,
        air_quality_df,
        on="time",
        how="outer",
        indicator=True,
        validate="one_to_one"
    )

    matched_records = int(
        (merged_df["_merge"] == "both").sum()
    )

    weather_only = int(
        (merged_df["_merge"] == "left_only").sum()
    )

    air_quality_only = int(
        (merged_df["_merge"] == "right_only").sum()
    )

    merged_df = merged_df.drop(columns=["_merge"])

    merged_df = validate_ranges(merged_df)

    # Convert visibility from metres to kilometres
    merged_df["visibility_km"] = (
        merged_df["visibility"] / 1000
    )

    merged_df = merged_df.drop(columns=["visibility"])

    merged_df = merged_df.sort_values(
        "time"
    ).reset_index(drop=True)

    required_columns = [
        "temperature_2m",
        "relative_humidity_2m",
        "visibility_km",
        "wind_speed_10m",
        "precipitation_probability",
        "us_aqi"
    ]

    merged_df["data_complete"] = (
        merged_df[required_columns]
        .notna()
        .all(axis=1)
    )

    complete_records = int(
        merged_df["data_complete"].sum()
    )

    total_records = len(merged_df)

    quality_summary = {
        "weather_records": len(weather_df),
        "air_quality_records": len(air_quality_df),
        "merged_records": total_records,
        "matched_records": matched_records,
        "weather_only_records": weather_only,
        "air_quality_only_records": air_quality_only,
        "duplicate_timestamps": int(
            merged_df["time"].duplicated().sum()
        ),
        "complete_records": complete_records,
        "incomplete_records": (
            total_records - complete_records
        ),
        "data_completeness_percent": round(
            complete_records / total_records * 100,
            2
        ) if total_records else 0,
        "missing_values": {
            column: int(count)
            for column, count in
            merged_df.isna().sum().items()
        }
    }

    return merged_df, quality_summary