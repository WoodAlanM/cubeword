import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Edges } from "@react-three/drei";
import * as THREE from "three";

type Vec3 = [number, number, number];

function Tile({
    id,
    size,
    position,
    onSelect,
    color,
}: {
    id: string;
    size: number;
    position: Vec3;
    onSelect: (id: string) => void;
    color?: string;
}) {
    return (
        <mesh
            position={position}
            onPointerDown={(e) => {
                e.stopPropagation();
                onSelect(id);
            }}
            onPointerOver={(e) => {
                e.stopPropagation();
                // optional hover behavior could go here
            }}
        >
            <planeGeometry args={[size, size]} />
            <meshStandardMaterial
                color={color ?? "lightgray"}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
}

function FaceGrid({
    faceKey,
    tileCount,
    cubeSize,
    rotation,
    position,
    colors,
    setColor,
}: {
    faceKey: string;
    tileCount: number;
    cubeSize: number;
    rotation: Vec3;
    position: Vec3;
    colors: Record<string, string>;
    setColor: (id: string, color: string) => void;
}) {
    const tileSize = cubeSize / tileCount;
    const half = cubeSize / 2;
    const offsets = useMemo(() => {
        const arr: number[] = [];
        const start = -half + tileSize / 2;
        for (let i = 0; i < tileCount; i++) arr.push(start + i * tileSize);
        return arr;
    }, [tileCount, tileSize, half]);

    return (
        <group position={position} rotation={rotation}>
            {offsets.map((ox, i) =>
                offsets.map((oy, j) => {
                    const id = `${faceKey}_${i}_${j}`;
                    const color = colors[id];
                    return (
                        <Tile
                            key={id}
                            id={id}
                            size={tileSize - 0.02}
                            position={[ox, oy, 0.01]}
                            color={color}
                            onSelect={(id) => setColor(id, "dodgerblue")}
                        />
                    );
                })
            )}
        </group>
    );
}

export default function Main() {
    const cubeSize = 5;
    const tileCount = 3; // change this to any NxN
    const [colors, setColors] = useState<Record<string, string>>({});

    function setColor(id: string, color: string) {
        setColors((s) => ({ ...s, [id]: color }));
    }

    const faces = [
        // front (+Z)
        { key: "F", rot: [0, 0, 0] as Vec3, pos: [0, 0, cubeSize / 2] as Vec3 },
        // back (-Z)
        {
            key: "B",
            rot: [0, Math.PI, 0] as Vec3,
            pos: [0, 0, -cubeSize / 2] as Vec3,
        },
        // right (+X)
        {
            key: "R",
            rot: [0, -Math.PI / 2, 0] as Vec3,
            pos: [cubeSize / 2, 0, 0] as Vec3,
        },
        // left (-X)
        {
            key: "L",
            rot: [0, Math.PI / 2, 0] as Vec3,
            pos: [-cubeSize / 2, 0, 0] as Vec3,
        },
        // top (+Y)
        {
            key: "U",
            rot: [-Math.PI / 2, 0, 0] as Vec3,
            pos: [0, cubeSize / 2, 0] as Vec3,
        },
        // bottom (-Y)
        {
            key: "D",
            rot: [Math.PI / 2, 0, 0] as Vec3,
            pos: [0, -cubeSize / 2, 0] as Vec3,
        },
    ];

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
                width: "100vw",
                overflow: "hidden",
            }}
        >
            <Canvas
                style={{
                    width: "80vw",
                    height: "80vh",
                    display: "block",
                }}
                camera={{ position: [6, 6, 6], near: 0.1, far: 1000 }}
            >
                <ambientLight />
                <directionalLight position={[5, 5, 5]} />
                <group>
                    {/* Invisible cube for edges */}
                    <mesh>
                        <boxGeometry args={[cubeSize, cubeSize, cubeSize]} />
                        <meshStandardMaterial transparent opacity={0} />
                        <Edges scale={1.01} threshold={15} color="black" />
                    </mesh>

                    {/* face tile grids */}
                    {faces.map((f) => (
                        <FaceGrid
                            key={f.key}
                            faceKey={f.key}
                            tileCount={tileCount}
                            cubeSize={cubeSize}
                            rotation={f.rot}
                            position={f.pos}
                            colors={colors}
                            setColor={setColor}
                        />
                    ))}
                </group>

                <OrbitControls target={[0, 0, 0]} />
            </Canvas>
        </div>
    );
}
