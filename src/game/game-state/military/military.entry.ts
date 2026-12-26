import type { Vector } from "@global/foundation/vector";
import { IDManager } from "./tag";
import { Troop } from "./troop";
import { uiEventBus } from "@global/listeners/ui-bus/ui-bus.entry";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";

type TroopRecord = {
    id: number,
    owner: string,
    position: Vector
};
export class TroopManager {
    // TODO: Stub
    private readonly idManager: IDManager;

    // id -> troop
    private readonly troopsID: Map<number, Troop>;
    // position -> troops
    private readonly troopsPos: Map<string, Set<Troop>>;
    
    private initListeners(): void {
        // actionEventBus
        actionEventBus.addGeometricListener("select_troops_on_tile", (tile) => {
            const ids = this.getIDsByTile(tile);
            ids.forEach(id => {
                actionEventBus.emitGenericEvent("troop_selected", id);
            });
        });

        // (HTML UI) God Menu
        uiEventBus.addGodHandler("troop_add", (input) => {
            const point = input[0];
            const owner = input[1];

            this.makeTroop(owner, point);
        });

        uiEventBus.addGodHandler("troop_remove", (input) => {
            const point = input[0];

            for (const id of this.getIDsByTile(point)) {
                this.deleteTroop(id);
            }
        });

        uiEventBus.addGodHandler("read_troop", (input) => {
            const point = input[0];

            console.log("troops on " + point.toString());
            for (const id of this.getIDsByTile(point)) {
                const troop = this.getTroop(id);
                console.log(`${id}: ${troop}`);
            }
        });
    }

    public constructor() {
        this.idManager = new IDManager();

        this.troopsID = new Map();
        this.troopsPos = new Map();

        this.initListeners();
    }

    public getTroop(id: number): TroopRecord|undefined {
        const troop = this.troopsID.get(id);
        if (troop) {
            return { id: troop.id, owner: troop.owner, position: troop.getPosition() };
        }
        return undefined;
    }

    public getIDsByTile(pos: Vector): number[] {
        const troops = this.troopsPos.get(pos.toString());
        const ids: number[] = [];
        if (troops) {
            troops.forEach(troop => ids.push(troop.id));
        }
        return ids;
    }

    private removeTroopFromPos(troop: Troop, pos: Vector): void {
        // remove from pos
        const posTroops = this.troopsPos.get(pos.toString());
        if (!posTroops) {
            throw new Error("expected troops on position to be defined");
        }
        const wasDeleted = posTroops.delete(troop);
        if (!wasDeleted) {
            throw new Error("expected troop to be on position");
        }

        // cleanup
        if (posTroops.size === 0) {
            this.troopsPos.delete(troop.getPosition().toString());
        }
    }

    private addTroopToPos(troop: Troop, pos: Vector): void {
        let posTroops: Set<Troop>|undefined = this.troopsPos.get(pos.toString());

        if (!posTroops) {
            posTroops = new Set();
            this.troopsPos.set(troop.getPosition().toString(), posTroops);
        }

        posTroops.add(troop);
    }

    public tick(): void {
        this.troopsID.forEach((troop: Troop) => {
            if (troop.isMoving()) {
                const oldPos = troop.getPosition();
                const hasNewPos = troop.tickMovement();
                if (hasNewPos) {
                    this.removeTroopFromPos(troop, oldPos);
                    this.addTroopToPos(troop, troop.getPosition());
                }
            }
        });
    }

    private addTroop(troop: Troop): void {
        this.troopsID.set(troop.id, troop);
        this.addTroopToPos(troop, troop.getPosition());
    }

    public makeTroop(owner: string, pos: Vector): number {
        const id = this.idManager.getID();
        const troop = new Troop(id, owner, pos);
        this.addTroop(troop);

        return id;
    }

    private removeTroop(troop: Troop): void {
        if (!this.troopsID.delete(troop.id)) {
            throw new Error("expected id to have troop");
        }

        this.removeTroopFromPos(troop, troop.getPosition());
    }

    public deleteTroop(id: number): void {
        const troop = this.troopsID.get(id);
        if (troop === undefined) {
            throw new Error("expected id to have troop");
        }

        this.removeTroop(troop);
        this.idManager.recycleID(id);
    }
}