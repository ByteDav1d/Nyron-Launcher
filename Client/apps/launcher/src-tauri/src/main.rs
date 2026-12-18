// Release builds are GUI applications: no console window.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    nyron_launcher_lib::run();
}
