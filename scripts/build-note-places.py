"""Create the offline Notes gazetteer from the GeoNames cities5000 and admin1 dumps."""
import argparse
import json
import zipfile
from pathlib import Path


def place_rows(archive, admin_names):
    with zipfile.ZipFile(archive) as source, source.open("cities5000.txt") as cities:
        for row in cities:
            fields = row.decode("utf-8").rstrip("\r\n").split("\t")
            name, latitude, longitude = fields[2] or fields[1], float(fields[4]), float(fields[5])
            country = fields[8]
            if not name or not country:
                continue
            if country not in {"US", "IN"} and int(fields[14] or 0) < 25000 and fields[7] not in {"PPLC", "PPLA"}:
                continue
            region = admin_names.get(f"{country}.{fields[10]}", "") if country in {"US", "IN"} else ""
            yield [round(latitude, 3), round(longitude, 3), name, country, region]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cities", type=Path, help="GeoNames cities5000.zip")
    parser.add_argument("admin", type=Path, help="GeoNames admin1CodesASCII.txt")
    parser.add_argument("output", nargs="?", type=Path, default=Path("public/note-places.json"))
    args = parser.parse_args()
    admin_names = {}
    for line in args.admin.read_text(encoding="utf-8").splitlines():
        code, name, ascii_name, _ = line.split("\t")
        admin_names[code] = ascii_name or name
    args.output.write_text(json.dumps({
        "source": "https://www.geonames.org/",
        "license": "https://creativecommons.org/licenses/by/4.0/",
        "places": sorted(set(tuple(place) for place in place_rows(args.cities, admin_names))),
    }, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
