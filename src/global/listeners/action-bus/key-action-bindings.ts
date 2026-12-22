import type { GenericAction, TimedAction } from "./action-event-types";

export type ActionBindings<T extends string> = Partial<Record<T, string[]>>;

// GenericAction (no arg) as only called once
export const PRESSED_BINDINGS: ActionBindings<GenericAction> = {
    // camera
    "camera_zoom_in": ["+"],
    "camera_zoom_out": ["-"],

    // game interaction
    "map_select": ["mouseLeft"],
    "map_deselect": ["escape"],

    // troop interaction
    "troop_movement_set": ["mouseRight"],
    "troop_movement_queue": ["shift", "mouseRight"],

    // troop interaction
    "troop_movement_stop": ["h"]
};

// TimedAction (delta time arg) as we call once per frame
export const HELD_BINDINGS: ActionBindings<TimedAction> = {
    // camera
    "camera_move_up": ["w"],
    "camera_move_down": ["s"],
    "camera_move_left": ["a"],
    "camera_move_right": ["d"],
};