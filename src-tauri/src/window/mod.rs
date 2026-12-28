#[cfg(target_os = "macos")]
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Manager, WindowEvent};

#[cfg(target_os = "macos")]
static HIDE_DOCK_ICON_WHEN_WINDOW_CLOSED: AtomicBool = AtomicBool::new(true);

#[cfg(target_os = "macos")]
#[tauri::command]
pub fn set_hide_dock_icon_when_window_closed(enabled: bool) {
    HIDE_DOCK_ICON_WHEN_WINDOW_CLOSED.store(enabled, Ordering::Relaxed);
}

#[tauri::command]
pub fn set_window_decoration_style(
    window: tauri::WebviewWindow,
    style: &str,
) -> Result<(), String> {
    let integrated = match style {
        "integrated" => true,
        "native" => false,
        _ => return Err(format!("Unknown window decoration style: {style}")),
    };

    #[cfg(target_os = "macos")]
    {
        crate::macos::window_controls::set_integrated_titlebar(&window, integrated)
    }

    #[cfg(windows)]
    {
        crate::windows::window_controls::set_integrated_titlebar(&window, integrated)
    }

    #[cfg(target_os = "linux")]
    {
        let _ = (window, integrated);
        Ok(())
    }
}

/// show the dock icon on macOS when the window is shown
#[cfg(target_os = "macos")]
pub fn show_dock_icon<R: tauri::Runtime>(app_handle: &tauri::AppHandle<R>) {
    let _ = app_handle.set_activation_policy(tauri::ActivationPolicy::Regular);
}

/// bring the main window to the front, restoring it first if it is hidden or
/// minimized (tao's set_focus is a no-op while the window is minimized)
pub fn show_main_window<R: tauri::Runtime>(app: &tauri::AppHandle<R>) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };

    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_focus();

    #[cfg(target_os = "macos")]
    show_dock_icon(app);
}

/// hide the dock icon on macOS when the window is hidden
#[cfg(target_os = "macos")]
fn hide_dock_icon<R: tauri::Runtime>(app_handle: &tauri::AppHandle<R>) {
    let _ = app_handle.set_activation_policy(tauri::ActivationPolicy::Accessory);
}

#[cfg(not(target_os = "macos"))]
fn hide_dock_icon<R: tauri::Runtime>(_app_handle: &tauri::AppHandle<R>) {}

fn hide_dock_icon_if_configured<R: tauri::Runtime>(app_handle: &tauri::AppHandle<R>) {
    #[cfg(target_os = "macos")]
    if !HIDE_DOCK_ICON_WHEN_WINDOW_CLOSED.load(Ordering::Relaxed) {
        return;
    }

    hide_dock_icon(app_handle);
}

fn is_tray_enabled<R: tauri::Runtime>(window: &tauri::Window<R>) -> bool {
    match window
        .app_handle()
        .state::<crate::tray::TrayState>()
        .is_enabled()
    {
        Ok(enabled) => enabled,
        Err(e) => {
            log::warn!("[Window] Failed to read tray state: {e}");
            false
        }
    }
}

fn is_tray_host_available<R: tauri::Runtime>(window: &tauri::Window<R>) -> bool {
    match window
        .app_handle()
        .state::<crate::tray::TrayState>()
        .is_host_available()
    {
        Ok(available) => available,
        Err(e) => {
            log::warn!("[Window] Failed to read tray host availability: {e}");
            false
        }
    }
}

/// handle window focus event
///
/// workaround for KDE/Wayland environments on Linux:
/// on KDE with Wayland, after hiding and showing the window,
/// the title-bar buttons (close, minimize, maximize) may stop working
/// toggling the resizable property appears to resolve this issue
///
/// references:
/// - https://github.com/tauri-apps/tao/issues/1046
/// - https://github.com/safing/portmaster/issues/1909
/// - https://github.com/nymtech/nym-vpn-client/issues/2768
#[cfg(target_os = "linux")]
pub fn handle_focus_event<R: tauri::Runtime>(window: &tauri::Window<R>) {
    let _ = window.set_resizable(false);
    let _ = window.set_resizable(true);
}

#[cfg(not(target_os = "linux"))]
pub fn handle_focus_event<R: tauri::Runtime>(_window: &tauri::Window<R>) {}

pub fn handle_window_event<R: tauri::Runtime>(window: &tauri::Window<R>, event: &WindowEvent) {
    #[cfg(target_os = "windows")]
    if window.label() == crate::tray::windows::WINDOW_LABEL {
        match event {
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                let _ = window.hide();
            }
            WindowEvent::Focused(false) => {
                crate::tray::windows::hide_after_focus_loss(window.app_handle());
            }
            WindowEvent::ThemeChanged(theme) => {
                crate::tray::windows::apply_theme(window, *theme);
            }
            _ => {}
        }
        return;
    }

    match event {
        WindowEvent::CloseRequested { api, .. }
            if is_tray_enabled(window) && is_tray_host_available(window) =>
        {
            // handle close request with tray integration
            // when the close button is clicked:
            // - if tray is enabled and a tray host is available: hide the window instead of closing
            // - if tray is disabled or no tray host is available: allow normal close behavior
            api.prevent_close();

            let _ = window.hide();
            hide_dock_icon_if_configured(window.app_handle());
        }
        WindowEvent::CloseRequested { .. } => {}
        #[cfg(target_os = "macos")]
        WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. } => {
            if let Some(webview_window) = window.app_handle().get_webview_window(window.label()) {
                crate::macos::window_controls::apply_traffic_light_scale(&webview_window);
            }
        }
        #[cfg(windows)]
        WindowEvent::Resized(_) if window.label() == "main" => {
            crate::windows::window_controls::sync_caption_overlay(window);
        }
        #[cfg(windows)]
        WindowEvent::ScaleFactorChanged { scale_factor, .. } if window.label() == "main" => {
            crate::windows::window_controls::sync_caption_overlay(window);
            if let Err(error) =
                crate::tray::update_windows_tray_icon(window.app_handle(), *scale_factor)
            {
                log::warn!("[Window] Failed to update tray icon for display scale: {error}");
            }
        }
        #[cfg(windows)]
        WindowEvent::Focused(false) if window.label() == "main" => {
            crate::windows::window_controls::clear_caption_hover(window);
        }
        WindowEvent::Focused(true) => {
            handle_focus_event(window);
        }
        _ => {}
    }
}
