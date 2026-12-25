import { Rectangle } from "@global/foundation/rectangle";
import { Vector } from "@global/foundation/vector";
import { GameState } from "../game/game-state/game-state.entry";
import { AssetManager } from "./asset-manager";
import { Camera } from "./camera";
import { COUNTRY_COLORS } from "./country-visuals";
import type { UIState } from "../game/ui-state/ui-state.entry";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";

export type RenderOrder = {
    texture: string,
    target: Rectangle,
    color?: string,
    alpha?: number,
    blend?: string
}

function makeRenderOrder(texture: string, target: Rectangle, color?: string, alpha?: number, blend?: string): RenderOrder {
    return {
        texture: texture,
        target: target,
        color: color,
        alpha: alpha,
        blend: blend
    };
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

export class RenderPlanner {
    private assetManager: AssetManager;

    private mapRenderMode: "political"|"geography"|"strategic";
    private detail: number; // renders per tiles, >= 1

    private camera: Camera;

    public constructor(assetManager: AssetManager, camera: Camera) {
        this.assetManager = assetManager;

        this.mapRenderMode = "strategic";
        this.detail = 1;

        this.camera = camera;
    }

    private getScreenDimensions(): Vector {
        return new Vector(window.innerWidth, window.innerHeight);
    }

    private getScreenCentre(): Vector {
        return this.getScreenDimensions().scale(0.5).round();
    }

    public initEventListeners(): void {
        actionEventBus.addGenericListener("cycle_map_mode", () => {
            switch (this.mapRenderMode) {
                case "political":
                    actionEventBus.emitGenericEvent("set_map_mode_geography");
                    break;
                case "geography":
                    actionEventBus.emitGenericEvent("set_map_mode_strategic");
                    break;
                case "strategic":
                    actionEventBus.emitGenericEvent("set_map_mode_political");
                    break;
                default:
                    throw new Error("unexpected mapRenderMode" + this.mapRenderMode);
            }
        });

        actionEventBus.addGenericListener("set_map_mode_political", () => {
            this.mapRenderMode = "political";
        });

        actionEventBus.addGenericListener("set_map_mode_geography", () => {
            this.mapRenderMode = "geography";
        });

        actionEventBus.addGenericListener("set_map_mode_strategic", () => {
            this.mapRenderMode = "strategic";
        });
    }

    /// PLAN TILE RENDER UTILITIES ///

    /**
     * Calculates target boundaries for a texture to be rendered as a tile on a hexagonal grid
     * @param gridTile texture used for the grid's tiles
     * @param texture texture to be rendered on tile
     * @param position grid coordinate (not screen pixel!) to render texture, starting from (0, 0)
     * @param offset (optional) how much to offset the texture
     * @returns Rectangle representing the texture as a tile on a map grid
     */
    private renderOnGrid(gridTile: string, texture: string, position: Vector, offset: Vector = new Vector(0, 0)): Rectangle {
        const tileDimension: Rectangle = this.assetManager.getSpriteBoundaries(gridTile);
        const startX = tileDimension.width * position.x + offset.x;
        const startY = tileDimension.height * position.y + offset.y;

        const textureDimension: Rectangle = this.assetManager.getSpriteBoundaries(texture);
        const textureHeightToWidth = textureDimension.height / textureDimension.width;
        // image height for fitting inside tile by width without stretching texture
        const scaledHeight = tileDimension.width * textureHeightToWidth;

        let targetDimensions: Rectangle;
        const isEvenLayer = position.y % (2 * this.detail) === 0;

        if (isEvenLayer) {
            targetDimensions = Rectangle.byPoint(
                startX,
                startY * 0.75 - scaledHeight,
                startX + tileDimension.width * this.detail,
                startY * 0.75 + (this.detail - 1) * scaledHeight
            );
        } else {
            targetDimensions = Rectangle.byPoint(
                startX + 0.5 * tileDimension.width * this.detail,
                startY * 0.75 - scaledHeight,
                startX + 1.5 * tileDimension.width * this.detail,
                startY * 0.75 + (this.detail - 1) * scaledHeight
            );
        }

        return targetDimensions;
    }

    private getBaseRender(x: number, y: number, terrain: string): RenderOrder|undefined {
        if (this.mapRenderMode === "political") {
            return undefined;
        }

        const terrainLabel: string = this.assetManager.getLabelFromName(terrain);

        const target: Rectangle = this.renderOnGrid("tile", terrainLabel, new Vector(x, y));

        return makeRenderOrder(terrainLabel, target);
    }

    private getDetailRender(x: number, y: number, terrain: string): RenderOrder|undefined {
        const detailLabel = "tile_" + terrain + "_detail";

        if (this.mapRenderMode === "political" || !this.assetManager.hasLabel(detailLabel)) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", detailLabel, new Vector(x, y));

        return makeRenderOrder(detailLabel, target);
    }

    private getOwnerRender(x: number, y: number, ownerTag: string|null): RenderOrder|undefined {
        if (ownerTag === null || this.mapRenderMode === "geography") {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", "tile_owner", new Vector(x, y));
        const ownerColor = COUNTRY_COLORS[ownerTag];

        let alpha;
        if (this.mapRenderMode === "strategic") alpha = 0.5;
        else if (this.mapRenderMode === "political") alpha = 1.0;

        return makeRenderOrder("tile_owner", target, ownerColor, alpha);
    }

    private getOccupationRender(x: number, y: number, ownerTag: string|null, controllerTag: string|null): RenderOrder|undefined {
        if (!controllerTag || ownerTag === controllerTag) {
            return undefined;
        }
        const target: Rectangle = this.renderOnGrid("tile", "tile_occupied", new Vector(x, y));
        const occupantColor = COUNTRY_COLORS[controllerTag];

        return makeRenderOrder("tile_occupied", target, occupantColor, 0.67);
    }

    private makeTroopRender(x: number, y: number): RenderOrder {
        const target: Rectangle = this.renderOnGrid("tile", "troop", new Vector(x, y));

        return makeRenderOrder("troop", target);
    }

    private getHoveredRender(x: number, y: number) {
        const target: Rectangle = this.renderOnGrid("tile", "tile_selecting", new Vector(x, y));

        return makeRenderOrder("tile_selecting", target, "yellow", 0.6);
    }

    private getSelectedRender(x: number, y: number) {
        const target: Rectangle = this.renderOnGrid("tile", "tile_selected", new Vector(x, y));

        return makeRenderOrder("tile_selected", target, "yellow", 0.8);
    }

    /// TILE CULLING

    /**
     * **Tiles may be out of bounds, use method getCornerTiles.**
     */
    private getRawCornerTiles(): { start: Vector, end: Vector } {
        const windowSize = this.getScreenDimensions();

        let displayedArea: Rectangle = new Rectangle(0, 0, windowSize.x, windowSize.y);
        displayedArea = this.antiZoomAndOffsetTarget(displayedArea); // by global position
    
        const tileDimensions: Rectangle = this.assetManager.getSpriteBoundaries("tile");
        const tileWidth = tileDimensions.width; // pixel per tileX
        const tileHeight = tileDimensions.height * 0.75; // pixel per tileY (0.75 for hexagonal grid layout, they are crammed!)

        const startX = Math.floor(displayedArea.x / tileWidth); // pixel start / pixel per tileX = start tileX
        const startY = Math.floor(displayedArea.y / tileHeight); // pixel start / pixel per tileY = start tileY
        const start = new Vector(startX, startY);

        const cornerPixelX = displayedArea.x + displayedArea.width;
        const cornerPixelY = displayedArea.y + displayedArea.height;
        const endX = Math.ceil(cornerPixelX / tileWidth); // pixel end / pixel per tileX = end tileX
        const endY = Math.ceil(cornerPixelY / tileHeight); // pixel end / pixel per tileY = end tileY
        const end = new Vector(endX, endY);

        return { start, end };
    }

    /**
     * Rounds *number* down to closest number divisible by *alignment*
     */
    private alignByFloor(number: number, alignment: number): number {
        return Math.floor(number / alignment) * alignment;
    }

    /**
     * Rounds *number* up to closest number divisible by *alignment*
     */
    private alignByCeil(number: number, alignment: number): number {
        return Math.ceil(number / alignment) * alignment;
    }

   /**
    * *Ensures tile-y is not out of bounds.*
    * @param margin tiles of margin (not pixels!)
    * @returns Top-left corner and bottom-right corner of tiles that can be seen on screen
    */
    private getCornerTiles(margin: number, mapHeight: number): { start: Vector, end: Vector } {
        const corners = this.getRawCornerTiles();

        const startX = this.alignByFloor(corners.start.x - margin, this.detail);

        let startY = corners.start.y - margin;
        startY = this.alignByFloor(startY, this.detail);
        startY = Math.max(0, startY);

        const start = new Vector(startX, startY);

        const endX = this.alignByCeil(corners.end.x + margin, this.detail);

        let endY = corners.end.y + margin;
        endY = Math.min(endY, mapHeight - 1);
        endY = this.alignByFloor(endY, this.detail);

        const end = new Vector(endX, endY);

        return { start, end };
    }

    /// CAMERA INTEGRATION METHODS ///

    private scaleByFocalPoint(shape: Rectangle, focalPoint: Vector, factor: number): Rectangle {
        shape = shape.translate(-focalPoint.x, -focalPoint.y); // translate shape such that focal point is on origin

        shape = shape.scale(factor); // scale the shifted shape around origin

        shape = shape.translate(focalPoint.x, focalPoint.y); // shift back such that focal point is back on original coordinates

        return shape; // return the scaled shape
    }

    /// DOES NOT MUTATE
    private zoomAndOffsetTarget(target: Rectangle): Rectangle {
        // displace by x, y
        target = target.translate(-this.camera.pos().x, -this.camera.pos().y);
        // zoom in
        target = this.scaleByFocalPoint(target, this.getScreenCentre(), this.camera.zoom());

        return target;
    }

    /// DOES NOT MUTATE
    private antiZoomAndOffsetTarget(source: Rectangle): Rectangle {
        source = this.scaleByFocalPoint(source, this.getScreenCentre(), 1 / this.camera.zoom()); // unzoom
        source = source.translate(this.camera.pos().x, this.camera.pos().y); // unoffset

        return source;
    }

    private screenToWorldPosition(position: Vector): Vector {
        const positionRect = new Rectangle(position.x, position.y, 0, 0);
        const globalPositionRect = this.antiZoomAndOffsetTarget(positionRect);

        return new Vector(globalPositionRect.x, globalPositionRect.y);
    }

    public screenToTile(position: Vector, gameState: GameState): Vector {
        const globalPos = this.screenToWorldPosition(position);
        const tileDimensions = this.assetManager.getSpriteBoundaries("tile");

        const tileY = Math.ceil(globalPos.y / (tileDimensions.height * 0.75));
        let tileX: number;
        if (tileY % 2 === 0) {
            tileX = mod(Math.floor(globalPos.x / tileDimensions.width), gameState.tiles.width);
        } else {
            tileX = mod(Math.floor(globalPos.x / (tileDimensions.width) - 0.5), gameState.tiles.width);
        }

        return new Vector(tileX, tileY);
    }

    /// PLANNING RENDER ///

    public planStateRender(gameState: GameState, uiState: UIState): RenderOrder[] {
        // set detail with respect to camera zoom
        const detailLimit = 4; // how many times we can zoom out before skipping
        this.detail = 1 / Math.min(1, this.camera.zoom() * 2 ** detailLimit);

        const renderQueue: RenderOrder[] = [];

        // === GAME STATE ===

        // declare render groups
        const baseRenders: RenderOrder[] = [];
        const detailRenders: RenderOrder[] = [];
        const ownerRenders: RenderOrder[] = [];
        const occupationRenders: RenderOrder[] = [];
        const troopRenders: RenderOrder[] = [];
        const uiRenders: RenderOrder[] = [];

        // generate renders of tiles visible on screen
        const margin: number = 4;
        const renderTiles = this.getCornerTiles(margin, gameState.tiles.height);

        for (let x = renderTiles.start.x; x <= renderTiles.end.x; x += this.detail) {
            for (let y = renderTiles.start.y; y <= renderTiles.end.y; y += this.detail) {
                const tileX = mod(x, gameState.tiles.width);
                const tileY = y;
                const tileXYVector = new Vector(tileX, tileY);

                const tileData = gameState.tiles.getTile(tileX, tileY);

                // ground
                const baseRender: RenderOrder|undefined = this.getBaseRender(x, y, tileData.terrain);
                if (baseRender) baseRenders.push(baseRender);

                const detailRender: RenderOrder|undefined = this.getDetailRender(x, y, tileData.terrain)
                if (detailRender) detailRenders.push(detailRender);

                // political
                const ownerRender: RenderOrder|undefined = this.getOwnerRender(x, y, tileData.owner);
                if (ownerRender) ownerRenders.push(ownerRender);

                const occcupantRender: RenderOrder|undefined = this.getOccupationRender(x, y, tileData.owner, tileData.controller);
                if (occcupantRender) occupationRenders.push(occcupantRender);

                // troop
                const hasTroops = gameState.troops.getIDsByTile(tileXYVector).length > 0;
                if (hasTroops) troopRenders.push(this.makeTroopRender(x, y));

                /// === UI STATE ===
                // hovered
                const hoveredTile = uiState.getHoveredTile();
                if (this.detail === 1 && hoveredTile && hoveredTile.equals(tileXYVector)) {
                    if (hoveredTile.equals(tileXYVector)) uiRenders.push(this.getHoveredRender(x, y));
                }

                // selected
                const selectedTile = uiState.getSelectedTile();
                if (this.detail === 1 && selectedTile && selectedTile.equals(tileXYVector)) {
                    if (selectedTile.equals(tileXYVector)) uiRenders.push(this.getSelectedRender(x, y));
                }
            }
        }

        // push render groups onto queue in order
        renderQueue.push(...baseRenders);
        renderQueue.push(...detailRenders);
        renderQueue.push(...ownerRenders);
        renderQueue.push(...occupationRenders);
        renderQueue.push(...troopRenders);
        renderQueue.push(...uiRenders);

        // transform by camera state
        renderQueue.forEach(renderOrder => renderOrder.target = this.zoomAndOffsetTarget(renderOrder.target));

        return renderQueue;
    }
}