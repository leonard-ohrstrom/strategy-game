import { Rectangle } from "@global/foundation/rectangle"

type SpriteRecord = {
    path: string,
    area: Rectangle
}

export const SPRITES: Record<string, SpriteRecord> = {
    // tile base
    tile: { // de facto just tile_owner
        path: "assets/tiles.png",
        area: new Rectangle(0, 837, 248, 277)
    },
    tile_plain: {
        path: "assets/tiles.png",
        area: new Rectangle(0, 0, 248, 277)
    },
    tile_forest: {
        path: "assets/tiles.png",
        area: new Rectangle(250, 0, 248, 277)
    },
    tile_hill: {
        path: "assets/tiles.png",
        area: new Rectangle(500, 0, 248, 277)
    },
    tile_marsh: {
        path: "assets/tiles.png",
        area: new Rectangle(750, 0, 248, 277)
    },
    tile_mountain: {
        path: "assets/tiles.png",
        area: new Rectangle(1000, 0, 248, 277)
    },
    tile_desert: {
        path: "assets/tiles.png",
        area: new Rectangle(1250, 0, 248, 277)
    },
    tile_snow: {
        path: "assets/tiles.png",
        area: new Rectangle(1500, 0, 248, 277)
    },
    tile_water: {
        path: "assets/tiles.png",
        area: new Rectangle(1750, 0, 248, 277)
    },
    tile_jungle: {
        path: "assets/tiles.png",
        area: new Rectangle(0, 279, 248, 277)
    },

    // tile detail
    tile_forest_detail: {
        path: "assets/tiles.png",
        area: new Rectangle(0, 558, 248, 277)
    },
    tile_marsh_detail: {
        path: "assets/tiles.png",
        area: new Rectangle(250, 558, 248, 277)
    },
    tile_mountain_detail: {
        path: "assets/tiles.png",
        area: new Rectangle(500, 558, 248, 277)
    },
    tile_jungle_detail: {
        path: "assets/tiles.png",
        area: new Rectangle(750, 558, 248, 277)
    },

    // tile political status
    tile_owner: {
        path: "assets/tiles.png",
        area: new Rectangle(0, 837, 248, 277)
    },
    tile_occupied: {
        path: "assets/tiles.png",
        area: new Rectangle(250, 837, 248, 277)
    },

    // tile hover/selected
    tile_selecting: {
        path: "assets/tiles.png",
        area: new Rectangle(500, 837, 248, 277)
    },
    tile_selected: {
        path: "assets/tiles.png",
        area: new Rectangle(750, 837, 248, 277)
    },

    // troops
    troop: {
        path: "assets/tiles.png",
        area: new Rectangle(1250, 837, 248, 277)
    },
    troop_selected: {
        path: "assets/tiles.png",
        area: new Rectangle(1000, 837, 248, 277)
    }
}