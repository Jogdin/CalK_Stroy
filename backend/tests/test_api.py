import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "CalK_Stroy" in data["project"]
    assert "swagger_documentation" in data

def test_health():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_climate_cities():
    response = client.get("/api/v1/climate/cities")
    assert response.status_code == 200
    cities = response.json()
    assert len(cities) >= 5
    moscow = next(c for c in cities if c["id"] == "moscow")
    assert moscow["t_cold_092"] == -26.0

def test_climate_height_gradient():
    payload = {
        "building_height": 100.0,
        "t_base": -26.0,
        "gradient": 0.5,
        "floors_count": 10
    }
    response = client.post("/api/v1/climate/height-gradient", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["t_top"] == -26.5
    assert len(data["floors"]) == 10

def test_thermal_heat_loss():
    payload = {
        "area": 20.0,
        "u_value": 0.5,
        "t_inside": 20.0,
        "t_outside": -26.0,
        "orientation_coef": 1.05,
        "n_coef": 1.0
    }
    response = client.post("/api/v1/thermal/heat-loss", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["heat_loss_watts"] > 0
    assert len(data["references"]) >= 1

def test_thermal_ground_zones():
    payload = {
        "building_width": 12.0,
        "building_length": 24.0,
        "t_inside": 20.0,
        "t_outside": -26.0,
        "is_insulated": False
    }
    response = client.post("/api/v1/thermal/ground-zones", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_area"] == 288.0
    assert len(data["zones"]) == 4

def test_heating_hydraulics():
    payload = {
        "flow_rate_m3_h": 2.5,
        "pipe_diameter_mm": 32.0,
        "pipe_length_m": 50.0,
        "roughness_mm": 0.01,
        "local_loss_coef_sum": 5.0
    }
    response = client.post("/api/v1/heating/hydraulics", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["flow_velocity_m_s"] > 0
    assert data["total_pressure_drop_kpa"] > 0

def test_heating_radiators():
    payload = {
        "heat_loss_watt": 2500.0,
        "t_inlet": 80.0,
        "t_outlet": 60.0,
        "t_room": 20.0,
        "nominal_section_power_watt": 180.0
    }
    response = client.post("/api/v1/heating/radiators", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["required_sections_count"] > 0

def test_ventilation_aerodynamics():
    payload = {
        "flow_rate_m3_h": 1500.0,
        "duct_shape": "round",
        "diameter_mm": 250.0,
        "length_m": 25.0
    }
    response = client.post("/api/v1/ventilation/aerodynamics", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["air_velocity_m_s"] > 0
    assert data["total_pressure_loss_pa"] > 0

def test_ventilation_ramzin():
    payload = {
        "t_db": 20.0,
        "relative_humidity_percent": 50.0
    }
    response = client.post("/api/v1/ventilation/ramzin-point", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert 7.0 <= data["moisture_content_g_kg"] <= 8.0
    assert 38.0 <= data["enthalpy_kj_kg"] <= 40.0

def test_cooling_chiller():
    payload = {
        "area_m2": 500.0,
        "specific_load_w_m2": 100.0,
        "fresh_air_flow_m3_h": 3000.0,
        "i_outdoor_summer": 54.0,
        "i_indoor_comfort": 44.0
    }
    response = client.post("/api/v1/cooling/chiller-capacity", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_cooling_load_kw"] > 0
    assert data["recommended_chiller_kw"] >= data["design_chiller_capacity_kw"]

def test_smoke_corridor():
    payload = {
        "corridor_length_m": 30.0,
        "corridor_width_m": 2.4,
        "corridor_height_m": 2.8,
        "door_height_m": 2.0,
        "door_width_m": 0.9
    }
    response = client.post("/api/v1/smoke/corridor", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["smoke_volumetric_flow_m3_h"] > 0

def test_smoke_atrium():
    payload = {
        "atrium_area_m2": 400.0,
        "atrium_height_m": 18.0,
        "fire_heat_release_kw": 3000.0,
        "smoke_free_height_m": 6.0
    }
    response = client.post("/api/v1/smoke/atrium", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["smoke_mass_flow_kg_s"] > 0
    assert data["minimum_exhaust_vents_area_m2"] > 0
