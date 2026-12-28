use tauri::{Emitter, Manager};

use super::{AppRuntime, TrayState};
use crate::app::events::request_frontend_quit;

/// runs the action for a tray menu entry; ids are shared with the macOS tray menu items
pub(in crate::tray) fn run(app: &tauri::AppHandle<AppRuntime>, id: &str) {
    match id {
        "show" => {
            crate::window::show_main_window(app);
        }
        "tray-settings" => {
            crate::window::show_main_window(app);
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("tray-settings", ());
            }
        }
        "sync" => {
            if app
                .state::<TrayState>()
                .has_caldav_account()
                .unwrap_or(true)
            {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.emit("tray-sync", ());
                }
            } else {
                crate::window::show_main_window(app);
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.emit("tray-add-account", ());
                }
            }
        }
        "quit" => {
            #[cfg(target_os = "macos")]
            {
                if crate::macos::quit::is_keyboard_shortcut() {
                    app.exit(0);
                } else {
                    request_frontend_quit(app);
                }
            }
            #[cfg(not(target_os = "macos"))]
            {
                request_frontend_quit(app);
            }
        }
        "tray-quit" => {
            request_frontend_quit(app);
        }
        _ => {}
    }
}
