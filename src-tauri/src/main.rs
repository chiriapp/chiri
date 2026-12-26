#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

mod app;
mod http;
mod install;
mod legacy;
mod linux;
mod logging;
mod notifications;
mod onboarding;
mod preferences;
mod push;
mod schema;
mod tray;
mod utils;
mod window;

#[cfg(target_os = "macos")]
mod macos;

#[cfg(target_os = "windows")]
mod windows;

fn main() {
    app::run();
}
