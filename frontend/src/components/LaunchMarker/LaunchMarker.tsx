import { latLonToVector3 } from "../../utils/coordinates";

interface Props {
    latitude: number;
    longitude: number;
}

export default function LaunchMarker({
    latitude,
    longitude,
}: Props) {

    const position = latLonToVector3(
        latitude,
        longitude,
        1.03
    );

    return (
        <mesh position={position}>

            <sphereGeometry args={[0.03, 16, 16]} />

            <meshStandardMaterial
                color="red"
                emissive="red"
                emissiveIntensity={2}
            />

        </mesh>
    );

}