export const EARTH_RADIUS_KM = 6378.137;
export const KM_TO_SCENE = 1 / EARTH_RADIUS_KM;

export type CartesianKm = [number, number, number];
export type ScenePoint = [number, number, number];

/** Convert Earth-centered kilometres to the scene's Earth-radius units. */
export function kmToScene(positionKm: CartesianKm): ScenePoint {
    return positionKm.map((coordinate) => coordinate * KM_TO_SCENE) as ScenePoint;
}

/** Samples the backend's zero-RAAN, zero-argument-of-periapsis orbital frame. */
export function sampleOrbitalPath(semiMajorAxisKm: number, eccentricity: number, inclinationDeg: number, segments = 128): ScenePoint[] {
    const inclination = (inclinationDeg * Math.PI) / 180;
    const semiLatusRectumKm = semiMajorAxisKm * (1 - eccentricity * eccentricity);
    const points: ScenePoint[] = [];
    for (let index = 0; index < segments; index += 1) {
        const trueAnomaly = (index / segments) * Math.PI * 2;
        const radiusKm = semiLatusRectumKm / (1 + eccentricity * Math.cos(trueAnomaly));
        points.push(kmToScene([
            radiusKm * Math.cos(trueAnomaly),
            radiusKm * Math.sin(trueAnomaly) * Math.cos(inclination),
            radiusKm * Math.sin(trueAnomaly) * Math.sin(inclination),
        ]));
    }
    return points;
}
