import json
import logging
import random
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

try:
    import google.generativeai as genai
except ImportError:  # pragma: no cover
    genai = None

logger = logging.getLogger(__name__)


@dataclass
class GeminiResult:
    """Container to hold parsed Gemini responses."""

    raw_text: str | None
    data: Any


class GeminiService:
    def __init__(self, api_key: Optional[str], model_name: str = "gemini-1.5-flash"):
        self.enabled = bool(api_key and genai is not None)
        self.model_name = model_name
        self._model = None

        if self.enabled:
            genai.configure(api_key=api_key)
            self._model = genai.GenerativeModel(model_name)
            logger.info("GeminiService initialized with model %s", model_name)
        else:
            logger.warning("GeminiService running in fallback mode (missing API key or package)")

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def score_user_profile(self, answers: Dict[str, Any]) -> Dict[str, Any]:
        prompt = (
            "You are a sustainability analyst. Score the following household/business on gas dependence.\n"
            "Return JSON with keys: score (0-120), tier, insights (string), "
            "pointBreakdown (array of {label, value}), targetGasUsage (number kg CO2e per month).\n"
            f"Answers: {json.dumps(answers)}"
        )
        response = self._invoke(prompt, fallback=self._fallback_score(answers))
        return response.data

    def generate_challenges(self, answers: Dict[str, Any], count: int = 3) -> List[Dict[str, Any]]:
        prompt = (
            "Suggest practical challenges that reduce fossil gas demand for the following profile. "
            "Return JSON array of objects with keys: title, description, category, estimatedPoints.\n"
            f"Profile: {json.dumps(answers)}\n"
            f"Number of challenges: {count}"
        )
        response = self._invoke(
            prompt,
            fallback={"challenges": self._fallback_challenges(answers, count)},
        )
        payload = response.data
        if isinstance(payload, dict) and "challenges" in payload:
            return payload["challenges"]
        if isinstance(payload, list):
            return payload
        return self._fallback_challenges(answers, count)

    def recommend_products(self, answers: Dict[str, Any], count: int = 3) -> List[Dict[str, Any]]:
        prompt = (
            "Given the energy profile below, recommend tangible products or services "
            "that help phase out fossil gas. Return JSON array with title, description, category, actionUrl."
            f" Profile: {json.dumps(answers)}."
        )
        response = self._invoke(
            prompt,
            fallback={"products": self._fallback_products(answers, count)},
        )
        payload = response.data
        if isinstance(payload, dict) and "products" in payload:
            return payload["products"]
        if isinstance(payload, list):
            return payload
        return self._fallback_products(answers, count)

    def recommend_company_plans(self, answers: Dict[str, Any], count: int = 3) -> List[Dict[str, Any]]:
        prompt = (
            "Suggest renewable energy or electrification plans that match this profile. "
            "Return JSON array with title, provider, description, incentive, actionUrl."
            f" Profile: {json.dumps(answers)}."
        )
        response = self._invoke(
            prompt,
            fallback={"plans": self._fallback_plans(count)},
        )
        payload = response.data
        if isinstance(payload, dict) and "plans" in payload:
            return payload["plans"]
        if isinstance(payload, list):
            return payload
        return self._fallback_plans(count)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    def _invoke(self, prompt: str, fallback: Any) -> GeminiResult:
        if not self.enabled or self._model is None:
            return GeminiResult(raw_text=None, data=fallback)

        try:
            response = self._model.generate_content(prompt)
            raw = response.text if hasattr(response, "text") else None
            parsed = self._extract_json(raw) if raw else None
            if parsed is None:
                logger.warning("Gemini response missing JSON payload, using fallback")
                return GeminiResult(raw_text=raw, data=fallback)
            return GeminiResult(raw_text=raw, data=parsed)
        except Exception as exc:  # pragma: no cover - network issues
            logger.error("Gemini invocation failed: %s", exc)
            return GeminiResult(raw_text=None, data=fallback)

    def _extract_json(self, payload: str | None) -> Optional[Any]:
        if payload is None:
            return None
        try:
            stripped = payload.strip()
            if stripped.startswith("{") or stripped.startswith("["):
                return json.loads(stripped)
            start = min(
                (idx for idx in (payload.find("{"), payload.find("[")) if idx != -1),
                default=-1,
            )
            if start == -1:
                return None
            closing = "}" if payload[start] == "{" else "]"
            end = payload.rfind(closing)
            if end == -1:
                return None
            snippet = payload[start : end + 1]
            return json.loads(snippet)
        except (ValueError, json.JSONDecodeError):
            return None

    # ------------------------------------------------------------------
    # Fallback generators
    # ------------------------------------------------------------------
    def _fallback_score(self, answers: Dict[str, Any]) -> Dict[str, Any]:
        size_map = {"small": 45, "medium": 65, "large": 75}
        base = 60
        base += size_map.get(str(answers.get("homeSize")).lower(), 55)
        if answers.get("hasGasVehicle") in ("yes", True):
            base -= 10
        if answers.get("userType") == "non-residential":
            base += 10
        gas_appliances = sum(
            len(answers.get(key, []))
            for key in ("cookingGas", "heatingWaterGas", "heatingHomeGas")
        )
        base += gas_appliances * 2
        base = max(20, min(120, base))

        point_breakdown = [
            {"label": "Property profile", "value": int(base * 0.4)},
            {"label": "Gas appliances", "value": int(base * 0.35)},
            {"label": "Mobility", "value": int(base * 0.25)},
        ]
        tier = "starter" if base < 50 else "builder" if base < 80 else "champion"
        target_usage = round(180 - base, 2)

        return {
            "score": int(base),
            "tier": tier,
            "insights": "Score calculated locally because Gemini fallback mode is active.",
            "pointBreakdown": point_breakdown,
            "targetGasUsage": target_usage,
        }

    def _fallback_challenges(self, answers: Dict[str, Any], count: int) -> List[Dict[str, Any]]:
        catalog = [
            ("Swap stovetop", "Pilot a two-week induction cooktop trial.", "kitchen"),
            ("Insulate boiler pipes", "Reduce standby losses with foam sleeves.", "heating"),
            ("Mobility shift", "Replace one short trip with walking or biking daily.", "mobility"),
            ("Fleet audit", "Log every gas appliance and rank replacement priority.", "planning"),
            ("Heat pump sprint", "Collect quotes from two certified installers.", "planning"),
        ]
        random.shuffle(catalog)
        return [
            {
                "title": title,
                "description": desc,
                "category": category,
                "estimatedPoints": random.randint(20, 60),
            }
            for title, desc, category in catalog[:count]
        ]

    def _fallback_products(self, answers: Dict[str, Any], count: int) -> List[Dict[str, Any]]:
        catalog = [
            {
                "title": "Compact Heat Pump Water Heater",
                "description": "Plug-and-play retrofit for small homes using 70% less energy.",
                "category": "water-heating",
                "actionUrl": "https://example.com/heat-pump-water-heater",
            },
            {
                "title": "Community Solar Subscription",
                "description": "Offset gas demand with 100% renewable electricity credits.",
                "category": "electricity",
                "actionUrl": "https://example.com/community-solar",
            },
            {
                "title": "E-cargo Bike Lease",
                "description": "Replace short gas vehicle trips with pedal-assist cargo bike.",
                "category": "mobility",
                "actionUrl": "https://example.com/e-cargo-bike",
            },
            {
                "title": "Smart Thermostat Bundle",
                "description": "Automate setbacks to trim heating gas use by 15%.",
                "category": "controls",
                "actionUrl": "https://example.com/smart-thermostat",
            },
        ]
        random.shuffle(catalog)
        return catalog[:count]

    def _fallback_plans(self, count: int) -> List[Dict[str, Any]]:
        catalog = [
            {
                "title": "District Heat Conversion Plan",
                "provider": "Nordic Heat Coop",
                "description": "Phase out onsite gas boilers by tapping low-carbon district loops.",
                "incentive": "Grants covering 40% of capex",
                "actionUrl": "https://example.com/district-heat",
            },
            {
                "title": "Renewable Energy Purchase Agreement",
                "provider": "BrightGrid Energy",
                "description": "Lock-in fixed price 100% renewable electricity for 10 years.",
                "incentive": "First-year credit of €250",
                "actionUrl": "https://example.com/repa",
            },
            {
                "title": "Multifamily Heat Pump Accelerator",
                "provider": "Urban Retrofit Fund",
                "description": "Bundles design, permitting, and financing for large buildings.",
                "incentive": "0% interest equipment loans",
                "actionUrl": "https://example.com/accelerator",
            },
            {
                "title": "Green Mobility for Fleets",
                "provider": "E-Move Leasing",
                "description": "Transition service vehicles to electric vans and bikes.",
                "incentive": "Per-vehicle rebates up to €4,000",
                "actionUrl": "https://example.com/fleet",
            },
        ]
        random.shuffle(catalog)
        return catalog[:count]

