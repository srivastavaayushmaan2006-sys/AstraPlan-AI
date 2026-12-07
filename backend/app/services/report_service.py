from html import escape
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.services.orbital_mechanics_service import EARTH_RADIUS_M, OrbitalMechanicsService


class ReportService:
    """Generate bounded, escaped educational mission reports."""

    @staticmethod
    def generate_report(mission: dict[str, Any]) -> bytes:
        buffer = BytesIO()
        document = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=0.65 * inch, leftMargin=0.65 * inch, topMargin=0.6 * inch, bottomMargin=0.6 * inch)
        styles = getSampleStyleSheet()
        title, heading, normal = styles["Title"], styles["Heading2"], styles["BodyText"]
        story: list[Any] = [Paragraph("AstraPlan Mission Report", title), Spacer(1, 16)]

        story.extend([Paragraph("Mission Overview", heading), Spacer(1, 6)])
        overview = [
            ("Mission type", mission.get("mission_type")),
            ("Payload", ReportService._format_kg(mission.get("payload_mass_kg"))),
            ("Target orbit", mission.get("target_orbit")),
            ("Recommended vehicle", mission.get("recommended_vehicle")),
            ("Launch provider", mission.get("provider")),
            ("Launch site", mission.get("launch_site")),
            ("Estimated cost", ReportService._format_currency(mission.get("estimated_cost_usd"))),
            ("Reliability estimate", ReportService._format_percent(mission.get("reliability"))),
            ("Weather assessment", mission.get("weather")),
            ("Mission score", mission.get("mission_score")),
        ]
        story.extend(ReportService._rows(overview, normal))

        orbital = mission.get("orbital_metrics") or {}
        altitude = orbital.get("reference_altitude_km", mission.get("target_altitude_km")) if isinstance(orbital, dict) else mission.get("target_altitude_km")
        if altitude is not None:
            eccentricity = float(orbital.get("eccentricity", mission.get("eccentricity", 0))) if isinstance(orbital, dict) else float(mission.get("eccentricity", 0))
            inclination = float(orbital.get("inclination_deg", mission.get("inclination_deg", 0))) if isinstance(orbital, dict) else float(mission.get("inclination_deg", 0))
            radius_km = 6378.137 + float(altitude)
            semi_major_axis_km = radius_km / (1 - eccentricity)
            service = OrbitalMechanicsService()
            altitudes = service.orbital_altitudes(semi_major_axis_km * 1000, eccentricity)
            metrics = [
                ("Periapsis altitude", f"{altitudes['periapsis_altitude_m'] / 1000:,.1f} km"),
                ("Apoapsis altitude", f"{altitudes['apoapsis_altitude_m'] / 1000:,.1f} km"),
                ("Eccentricity", f"{eccentricity:.6f}"),
                ("Inclination", f"{inclination:.2f} deg"),
                ("Periapsis velocity", f"{service.vis_viva_velocity(radius_km, semi_major_axis_km):.3f} km/s"),
                ("Orbital period", f"{service.orbital_period(semi_major_axis_km) / 60:.1f} minutes"),
                ("Specific energy", f"{service.specific_orbital_energy(semi_major_axis_km):.3f} km2/s2"),
            ]
            story.extend([Spacer(1, 14), Paragraph("Orbital Metrics", heading), Spacer(1, 6)])
            story.extend(ReportService._rows(metrics, normal))
            story.append(Paragraph("These metrics use an idealized two-body Earth model and are not flight-dynamics guidance.", normal))

        breakdown = mission.get("score_breakdown")
        if isinstance(breakdown, dict):
            story.extend([Spacer(1, 14), Paragraph("Score Breakdown", heading), Spacer(1, 6)])
            story.extend(ReportService._rows([(key.replace("_", " ").title(), value) for key, value in breakdown.items()], normal))

        story.extend([Spacer(1, 14), Paragraph("Recommendation Rationale", heading), Spacer(1, 6)])
        story.extend(ReportService._bullets(mission.get("recommendation_reasons", []), normal, "No recommendation rationale was provided."))

        warnings = mission.get("recommendation_warnings", [])
        if warnings:
            story.extend([Spacer(1, 10), Paragraph("Planning Warnings", heading), Spacer(1, 6)])
            story.extend(ReportService._bullets(warnings, normal))

        alternatives = mission.get("alternatives", [])
        if alternatives:
            story.extend([Spacer(1, 14), Paragraph("Alternative Vehicles", heading), Spacer(1, 6)])
            data = [[Paragraph("Vehicle", normal), Paragraph("Provider", normal), Paragraph("Score", normal), Paragraph("Cost", normal)]]
            for alternative in alternatives:
                data.append([ReportService._paragraph(alternative.get("vehicle"), normal), ReportService._paragraph(alternative.get("provider"), normal), ReportService._paragraph(alternative.get("score"), normal), ReportService._paragraph(ReportService._format_currency(alternative.get("launch_cost_usd")), normal)])
            table = Table(data, colWidths=[2.0 * inch, 1.7 * inch, 0.8 * inch, 1.2 * inch], repeatRows=1)
            table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e5e7eb")), ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#9ca3af")), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5)]))
            story.append(table)

        story.extend([Spacer(1, 16), Paragraph("Limitations and Assumptions", heading), Spacer(1, 6), Paragraph("AstraPlan-AI is an independent educational simulation. Cost, reliability, weather, vehicle, and scoring values are planning estimates from project datasets and are not certified engineering calculations, launch authorization, or real-time tracking. Verify all information with authoritative sources before use.", normal), Spacer(1, 20), Paragraph("Generated by AstraPlan", heading)])
        document.build(story)
        pdf = buffer.getvalue()
        buffer.close()
        return pdf

    @staticmethod
    def _paragraph(value: object, style: Any) -> Paragraph:
        return Paragraph(escape(ReportService._display(value)), style)

    @staticmethod
    def _rows(rows: list[tuple[str, object]], style: Any) -> list[Paragraph]:
        return [Paragraph(f"<b>{escape(label)}:</b> {escape(ReportService._display(value))}", style) for label, value in rows]

    @staticmethod
    def _bullets(values: object, style: Any, empty: str | None = None) -> list[Paragraph]:
        items = values if isinstance(values, list) else []
        if not items and empty:
            items = [empty]
        return [Paragraph(f"- {escape(ReportService._display(value))}", style) for value in items]

    @staticmethod
    def _display(value: object) -> str:
        return "Not available" if value is None else str(value)

    @staticmethod
    def _format_currency(value: object) -> str:
        return f"${float(value):,.0f}" if value is not None else "Not available"

    @staticmethod
    def _format_kg(value: object) -> str:
        return f"{float(value):,.0f} kg" if value is not None else "Not available"

    @staticmethod
    def _format_percent(value: object) -> str:
        return f"{float(value):.0%}" if value is not None else "Not available"
