import type { GenericAction, GeometricAction, TimedAction } from "./defined-actions";

export type ActionBindings<T extends string> = Partial<Record<T, string[]>>;

export const PRESSED_BINDINGS: ActionBindings<GenericAction> = {
    // camera
    "camera_zoom_in": ["+"],
    "camera_zoom_out": ["-"],

    // game interaction
    "map_select": ["mouseLeft"],
    "map_deselect": ["escape"],

    // troop interaction
    "troop_movement_set": ["mouseRight"],
    "troop_movement_queue": ["shift", "mouseRight"]
};

export const HELD_BINDINGS: ActionBindings<TimedAction> = {
    // camera
    "camera_move_up": ["w"],
    "camera_move_down": ["s"],
    "camera_move_left": ["a"],
    "camera_move_right": ["d"],

    // troop interaction
    "troop_movement_stop": ["h"]
};