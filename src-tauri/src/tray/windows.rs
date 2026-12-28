use log::{debug, error};
use tauri::{
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    window::{Effect, EffectsBuilder},
    AppHandle, Emitter, Manager, PhysicalPosition, Position, Rect, Size, WebviewUrl, WebviewWindow,
    WebviewWindowBuilder,
};
use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
use windows::Win32::Graphics::Dwm::{
    DwmSetWindowAttribute, DWMWA_TRANSITIONS_FORCEDISABLED, DWMWA_USE_IMMERSIVE_DARK_MODE,
    DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND,
};
use windows::Win32::UI::WindowsAndMessaging::{
    GetWindowLongPtrW, SendMessageW, SetWindowLongPtrW, SetWindowPos, GWL_STYLE, SWP_FRAMECHANGED,
    SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, SWP_NOZORDER, WM_NCACTIVATE, WS_BORDER, WS_CAPTION,
    WS_POPUP, WS_SYSMENU, WS_THICKFRAME,
};

use super::{actions, icon, AppRuntime, TrayState, LAST_SYNC_NEVER};

pub(crate) const WINDOW_LABEL: &str = "tray-menu";
const STATE_EVENT: &str = "tray-menu-state";
// keep in sync with the fixed row layout in src/components/TrayMenu.tsx
const WINDOW_WIDTH: f64 = 224.0;
const WINDOW_HEIGHT: f64 = 177.0;

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct TrayMenuState {
    last_sync_text: String,
    has_caldav_account: bool,
}

fn menu_state(app: &AppHandle<AppRuntime>) -> TrayMenuState {
    let state = app.state::<TrayState>();
    TrayMenuState {
        last_sync_text: state
            .last_sync_text()
            .unwrap_or_else(|_| LAST_SYNC_NEVER.into()),
        has_caldav_account: state.has_caldav_account().unwrap_or(true),
    }
}

pub(in crate::tray) fn initialize(
    app_handle: &AppHandle<AppRuntime>,
    state: &TrayState,
    enabled: bool,
) -> Result<(), String> {
    // in dev mode the frontend can reload while the Rust process stays alive
    // guard against creating a second tray icon on top of the existing one
    let tray_id = tauri::tray::TrayIconId::new("main");
    if app_handle.tray_by_id(&tray_id).is_some() {
        debug!("[Tray] Tray already exists, skipping re-initialization");
        state.set_enabled(enabled)?;
        if let Some(tray) = app_handle.tray_by_id(&tray_id) {
            let _ = tray.set_visible(enabled);
        }
        return Ok(());
    }

    state.set_enabled(enabled)?;

    if !enabled {
        debug!("[Tray] Tray disabled, skipping initialization");
        return Ok(());
    }

    ensure_menu_window(app_handle).map_err(|error| {
        error!("[Tray] Failed to create tray menu window: {error}");
        error.to_string()
    })?;

    let (tray_icon, theme, icon_label) = icon::load(app_handle)?;
    debug!("[Tray] Tray icon loaded (theme: {theme:?}, icon: {icon_label})");

    let tray_app_handle = app_handle.clone();
    TrayIconBuilder::with_id("main")
        .icon(tray_icon)
        .tooltip("Chiri")
        .show_menu_on_left_click(false)
        .on_tray_icon_event(move |_tray, event| match event {
            TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            }
            | TrayIconEvent::DoubleClick {
                button: MouseButton::Left,
                ..
            } => crate::window::show_main_window(&tray_app_handle),
            TrayIconEvent::Click {
                button: MouseButton::Right,
                button_state: MouseButtonState::Up,
                rect,
                ..
            } => show_menu(&tray_app_handle, rect),
            _ => {}
        })
        .build(app_handle)
        .map_err(|error| {
            error!("[Tray] Failed to build tray: {error}");
            error.to_string()
        })?;

    Ok(())
}

fn ensure_menu_window(app: &AppHandle<AppRuntime>) -> tauri::Result<WebviewWindow<AppRuntime>> {
    if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
        return Ok(window);
    }

    let window =
        WebviewWindowBuilder::new(app, WINDOW_LABEL, WebviewUrl::App("tray-menu.html".into()))
            .title("Chiri")
            .inner_size(WINDOW_WIDTH, WINDOW_HEIGHT)
            .decorations(false)
            .transparent(true)
            .no_redirection_bitmap(true)
            // the shadow comes from DWM's own window frame instead; tao's
            // undecorated shadow pads the rect with invisible resize borders
            .shadow(false)
            .resizable(false)
            .minimizable(false)
            .maximizable(false)
            .skip_taskbar(true)
            .always_on_top(true)
            .visible(false)
            .focused(false)
            .effects(EffectsBuilder::new().effect(Effect::Acrylic).build())
            .build()?;

    if let Ok(handle) = window.hwnd() {
        let hwnd = HWND(handle.0 as _);
        let corner = DWMWCP_ROUND;
        let _ = unsafe {
            DwmSetWindowAttribute(
                hwnd,
                DWMWA_WINDOW_CORNER_PREFERENCE,
                std::ptr::from_ref(&corner).cast(),
                std::mem::size_of_val(&corner) as u32,
            )
        };
        set_immersive_dark_mode(
            hwnd,
            window
                .theme()
                .map(|theme| theme == tauri::Theme::Dark)
                .unwrap_or(true),
        );
        // a menu should vanish at once, without DWM's hide transition
        let transitions_disabled: i32 = 1;
        let _ = unsafe {
            DwmSetWindowAttribute(
                hwnd,
                DWMWA_TRANSITIONS_FORCEDISABLED,
                std::ptr::from_ref(&transitions_disabled).cast(),
                std::mem::size_of_val(&transitions_disabled) as u32,
            )
        };
    }

    Ok(window)
}

fn set_immersive_dark_mode(hwnd: HWND, dark: bool) {
    let dark_mode: i32 = i32::from(dark);
    let _ = unsafe {
        DwmSetWindowAttribute(
            hwnd,
            DWMWA_USE_IMMERSIVE_DARK_MODE,
            std::ptr::from_ref(&dark_mode).cast(),
            std::mem::size_of_val(&dark_mode) as u32,
        )
    };
}

pub(crate) fn apply_theme<R: tauri::Runtime>(window: &tauri::Window<R>, theme: tauri::Theme) {
    if let Ok(handle) = window.hwnd() {
        set_immersive_dark_mode(HWND(handle.0 as _), theme == tauri::Theme::Dark);
    }
}

fn show_menu(app: &AppHandle<AppRuntime>, anchor: Rect) {
    let window = match ensure_menu_window(app) {
        Ok(window) => window,
        Err(error) => {
            error!("[Tray] Failed to open tray menu window: {error}");
            return;
        }
    };

    let _ = window.emit_to(WINDOW_LABEL, STATE_EVENT, menu_state(app));

    if let Ok(size) = window.outer_size() {
        let scale = window.scale_factor().unwrap_or(1.0);
        let (anchor_x, anchor_y, anchor_width, anchor_height) = physical_rect(anchor, scale);
        let width = f64::from(size.width);
        let height = f64::from(size.height);
        let mut x = anchor_x + anchor_width - width;
        let mut y = anchor_y - height;

        if let Ok(Some(monitor)) = app.monitor_from_point(
            anchor_x + anchor_width / 2.0,
            anchor_y + anchor_height / 2.0,
        ) {
            let area = monitor.work_area();
            let left = f64::from(area.position.x);
            let top = f64::from(area.position.y);
            let right = left + f64::from(area.size.width);
            let bottom = top + f64::from(area.size.height);
            x = x.clamp(left, (right - width).max(left));
            y = (bottom - height).clamp(top, (bottom - height).max(top));
        }

        let _ = window.set_position(Position::Physical(PhysicalPosition::new(
            x.round() as i32,
            y.round() as i32,
        )));
    }

    // DWM draws the backdrop in a flat fallback colour while it frames the
    // window inactive, so mark the frame active around the moment it appears;
    // otherwise the first frames after showing are solid grey
    if let Ok(handle) = window.hwnd() {
        let hwnd = HWND(handle.0 as _);
        frame_active(hwnd);
        let _ = window.show();
        frame_active(hwnd);
        popup_style(hwnd);
    } else {
        let _ = window.show();
    }
    let _ = window.set_focus();
}

fn frame_active(hwnd: HWND) {
    let _ = unsafe { SendMessageW(hwnd, WM_NCACTIVATE, Some(WPARAM(1)), Some(LPARAM(-1))) };
}

/// DWM gives rounded windows its large window shadow; a popup style window
/// gets the tighter popup shadow menus and flyouts have
fn popup_style(hwnd: HWND) {
    unsafe {
        let style = GetWindowLongPtrW(hwnd, GWL_STYLE) as u32;
        let popup =
            (style & !(WS_BORDER.0 | WS_SYSMENU.0 | WS_CAPTION.0 | WS_THICKFRAME.0)) | WS_POPUP.0;
        SetWindowLongPtrW(hwnd, GWL_STYLE, popup as isize);
        let _ = SetWindowPos(
            hwnd,
            None,
            0,
            0,
            0,
            0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED,
        );
    }
}

fn physical_rect(rect: Rect, scale: f64) -> (f64, f64, f64, f64) {
    let (x, y) = match rect.position {
        Position::Physical(position) => (f64::from(position.x), f64::from(position.y)),
        Position::Logical(position) => (position.x * scale, position.y * scale),
    };
    let (width, height) = match rect.size {
        Size::Physical(size) => (f64::from(size.width), f64::from(size.height)),
        Size::Logical(size) => (size.width * scale, size.height * scale),
    };
    (x, y, width, height)
}

pub(in crate::tray) fn hide<R: tauri::Runtime>(app: &tauri::AppHandle<R>) {
    if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
        let _ = window.hide();
    }
}

pub(crate) fn hide_after_focus_loss<R: tauri::Runtime>(app: &tauri::AppHandle<R>) {
    if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
        let _ = window.hide();
    }
}

pub(in crate::tray) fn emit_state(app: &AppHandle<AppRuntime>) {
    if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
        let _ = window.emit_to(WINDOW_LABEL, STATE_EVENT, menu_state(app));
    }
}

#[tauri::command]
pub fn get_tray_menu_state(app: AppHandle<AppRuntime>) -> TrayMenuState {
    menu_state(&app)
}

#[tauri::command]
pub fn hide_tray_menu(app: AppHandle<AppRuntime>) {
    hide(&app);
}

#[tauri::command]
pub fn tray_menu_action(app: AppHandle<AppRuntime>, action: String) -> Result<(), String> {
    hide(&app);
    let id = match action.as_str() {
        "show" => "show",
        "settings" => "tray-settings",
        "sync" => "sync",
        "quit" => "tray-quit",
        _ => return Err(format!("unknown tray menu action: {action}")),
    };
    actions::run(&app, id);
    Ok(())
}
