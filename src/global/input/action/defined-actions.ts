export type TimedAction =
    "camera_move_up"
    | "camera_move_down"
    | "camera_move_left"
    | "camera_move_right"

export type GeometricAction =
    "tile_selected";

export type GenericAction =
    "camera_zoom_in"
    | "camera_zoom_out"

    | "map_select"
    | "map_deselect"

    | "troop_movement_set"
    | "troop_movement_queue"
    | "troop_movement_stop";

export type OtherAction =
    "troop_selected"; // number: id