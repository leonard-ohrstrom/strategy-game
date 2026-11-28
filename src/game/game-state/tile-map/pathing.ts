import { LRUCache } from "../../../foundation/cache";
import { Vector } from "../../../foundation/vector";
import type { Tile } from "./tile";

type Path = readonly Vector[];

type MovementCondition = (tile: Tile) => boolean;

export class PathingManager {
    private tileGrid: readonly (readonly Tile[])[];
    private pathCache: LRUCache<string, Path | null>; // null if no path exists

    public constructor(tileGrid: readonly (readonly Tile[])[]) {
        this.tileGrid = tileGrid;

        this.pathCache = new LRUCache<string, Path | null>(1000);
    }

    private getCacheKey(start: Vector, end: Vector, version: number): string {
        return `${start.toString()}-${end.toString()}-${version}`;
    }

    private getCachedPath(start: Vector, end: Vector, version: number): Path | null | undefined {
        const key: string = this.getCacheKey(start, end, version);

        return this.pathCache.get(key);
    }

    private setCachedPath(start: Vector, end: Vector, version: number, path: Path | null) {
        const key: string = this.getCacheKey(start, end, version);

        this.pathCache.set(key, path);
    }

    /// heuristic
    private hexDistance(v1: Vector, v2: Vector): number {
        return (
            Math.abs(v1.x - v2.x) +
            Math.abs(v1.y - v2.y) +
            Math.abs((v1.x - v1.y) - (v2.x - v2.y))
        ) / 2
    }

    private isPositionOnGrid(position: Vector): boolean {
        return position.x < this.tileGrid.length && position.y < this.tileGrid[0].length;
    }

    private tileByVector(vector: Vector): Tile | undefined {
        return this.isPositionOnGrid(vector)? this.tileGrid[vector.x][vector.y]: undefined;
    }

    /// try going by compass
    private lazyPath(start: Vector, end: Vector,
        condition: MovementCondition): Path | null | undefined {
        const path: Vector[] = [];
        let current: Vector = start.copy();

        const directions = [
            new Vector(1, 0),   // east
            new Vector(1, 1),   // south-east
            new Vector(0, 1),   // south-west
            new Vector(-1, 0),  // west
            new Vector(-1, -1), // north-west
            new Vector(1, -1)   // north-east
        ]

        while (!current.equals(end)) {
            const nextPos: Vector | undefined = directions
                .map(direction => direction.add(current))
                .find(pos =>
                    this.tileByVector(pos) !== undefined &&
                    condition(this.tileByVector(pos)!) &&
                    this.hexDistance(pos, end) < this.hexDistance(current, end)
                );

            if (nextPos === undefined) {
                return undefined;
            }

            path.push(nextPos);
            current = nextPos;
        }

        return path;
    }

    private proPath(start: Vector, end: Vector, condition: MovementCondition): Path | null {
        // TODO: Stub

        // greedy best first search?

        return [];
    }

    public getPath(start: Vector, end: Vector, condition: MovementCondition, version: number): Path | null {
        let path: Path | null | undefined;

        path = this.getCachedPath(start, end, version);
        if (path !== undefined) {
            return path;
        }

        path = this.lazyPath(start, end, condition);
        if (path !== undefined) {
            this.setCachedPath(start, end, version, path);
            return path;
        }

        path = this.proPath(start, end, condition);
        this.setCachedPath(start, end, version, path);

        return path;
    }
}