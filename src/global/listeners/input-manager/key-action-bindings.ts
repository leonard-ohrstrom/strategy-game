import type { GenericAction, TimedAction } from "../action-bus/action-events";

export type ActionBindings<T extends string> = Partial<Record<T, string[]>>;

// GenericAction (no arg) as only called once
export const PRESSED_BINDINGS: ActionBindings<GenericAction> = {
    // TODO: multiple bindings are frame independent, and how to ignore more general keybind when necessary?

    // camera
    "camera_zoom_in": ["+"],
    "camera_zoom_out": ["-"],

    // time
    "pause_toggle": [" "],
    "decrease_time_speed": ["l"],
    "increase_time_speed": ["o"],

    // game interaction
    "map_select": ["mouseLeft"],
    "map_deselect": ["escape"],

    // troop interaction
    "troop_movement_set": ["mouseRight"],
    "troop_movement_queue": ["q"],

    // troop interaction
    "troop_movement_stop": ["h"]
};

// TimedAction (delta time arg) we call once per frame while key held
export const HELD_BINDINGS: ActionBindings<TimedAction> = {
    // camera
    "camera_move_up": ["w"],
    "camera_move_down": ["s"],
    "camera_move_left": ["a"],
    "camera_move_right": ["d"],
};