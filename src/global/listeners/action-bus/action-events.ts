export type TimedAction =
    "camera_move_up"
    | "camera_move_down"
    | "camera_move_left"
    | "camera_move_right";

export type GeometricAction =
    "tile_hovered" // TODO: Move (to uiEventBus?)
    | "tile_selected" // TODO: Move (to uiEventBus?)

    | "select_troops_on_tile";

export type GenericAction =
    // undefined
    "cycle_map_mode"
    | "set_map_mode_political"
    | "set_map_mode_geography"
    | "set_map_mode_strategic"

    | "camera_zoom_in"
    | "camera_zoom_out"

    | "select"
    | "deselect"

    | "troop_movement_set"
    | "troop_movement_queue"
    | "troop_movement_stop"

    | "pause_toggle"
    | "decrease_time_speed"
    | "increase_time_speed"

    // number
    | "troop_selected";