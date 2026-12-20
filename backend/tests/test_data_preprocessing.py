import asyncio
import json

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)


async def main():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    df, quality = preprocess_environment_data(data)

    print("\n" + "=" * 60)
    print("WINTERSHIELD AI - DATA PREPROCESSING")
    print("=" * 60)

    print("\nDATASET SHAPE:")
    print(df.shape)

    print("\nFIRST 5 RECORDS:")

    columns = [
        "time",
        "temperature_2m",
        "relative_humidity_2m",
        "visibility_km",
        "wind_speed_10m",
        "us_aqi",
        "data_complete"
    ]

    print(df[columns].head().to_string(index=False))

    print("\nDATA QUALITY SUMMARY:")
    print(json.dumps(quality, indent=4))

    print("\nDATA TYPES:")
    print(df.dtypes)


if __name__ == "__main__":
    asyncio.run(main())