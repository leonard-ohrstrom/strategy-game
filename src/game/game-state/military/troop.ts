import type { Vector } from "@global/foundation/vector";

export class Troop {
    public readonly id: number;
    public readonly owner: string;

    private position: Vector;

    private nextPosition: Vector|null;
    private movementQueue: Vector[];
    private movementPercentage: number;

    public constructor(id: number, owner: string, position: Vector) {
        this.id = id;
        this.owner = owner;

        this.position = position.copy();

        this.nextPosition = null;
        this.movementQueue = [];
        this.movementPercentage = 0;
    }

    public getPosition(): Vector {
        return this.position.copy();
    }

    public isMoving(): boolean {
        return this.nextPosition !== null || this.movementQueue.length > 0;
    }

    /**
     * @returns true if position changed
     */
    public tickMovement(): boolean {
        const hasArrived: boolean = this.movementPercentage >= 1;

        if (!this.nextPosition) {
            this.nextPosition = this.movementQueue.shift() ?? null;
        }

        if (this.nextPosition) {
            if (hasArrived) {
                this.position = this.nextPosition;
                this.movementPercentage = 0;
                this.nextPosition = this.movementQueue.shift() ?? null;

                return true;
            } else {
                this.movementPercentage += 0.1; // TODO: Movement based on terrain
            }
        }

        return false;
    }

    /**
     * Stop all current and queued movements of the troop.
     */
    public movementStop(): void {
        this.nextPosition = null;
        this.movementQueue = [];
        this.movementPercentage = 0;
    }

    /**
     * Sets the troop to a new movement target, cancelling the current and all enqueued movements.
     * @param target_tile Vector of tile position to set
     */
    public movementSet(path: readonly Vector[]): void {
        this.movementQueue = [...path];
    }

    /**
     * Enqueues a given movement target to the troop.
     * @param target_tile Vector of tile position to enqueue
     */
    public movementAdd(path: readonly Vector[]): void {
        this.movementQueue.push(...path);
    }
}