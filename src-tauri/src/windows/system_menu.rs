use tauri::Manager;
use windows::Win32::Foundation::{HWND, LPARAM, POINT, RECT, WPARAM};
use windows::Win32::UI::HiDpi::GetDpiForWindow;
use windows::Win32::UI::WindowsAndMessaging::{
    EnableMenuItem, GetCursorPos, GetSystemMenu, GetWindowLongPtrW, GetWindowRect, IsIconic,
    IsZoomed, PostMessageW, SetForegroundWindow, TrackPopupMenuEx, GWL_STYLE, HMENU,
    MENU_ITEM_FLAGS, MF_BYCOMMAND, MF_ENABLED, MF_GRAYED, SC_MAXIMIZE, SC_MINIMIZE, SC_MOVE,
    SC_RESTORE, SC_SIZE, TPM_RETURNCMD, TPM_RIGHTBUTTON, WINDOW_STYLE, WM_SYSCOMMAND,
    WS_MAXIMIZEBOX, WS_MINIMIZEBOX, WS_THICKFRAME,
};

/// shows the window's system menu, anchored either at the cursor (right-click
/// on the titlebar) or near the window corner (Alt+Space)
#[tauri::command]
pub fn show_window_system_menu(
    window: tauri::WebviewWindow,
    anchor: Option<String>,
) -> Result<(), String> {
    let hwnd = window.hwnd().map_err(|error| error.to_string())?;
    let hwnd_value = hwnd.0 as isize;
    let anchor_top_left = anchor.as_deref() == Some("top-left");

    window
        .app_handle()
        .run_on_main_thread(move || unsafe {
            show_system_menu(HWND(hwnd_value as _), anchor_top_left);
        })
        .map_err(|error| error.to_string())
}

unsafe fn show_system_menu(hwnd: HWND, anchor_top_left: bool) {
    let menu = GetSystemMenu(hwnd, false);
    if menu.0.is_null() {
        return;
    }

    let zoomed = IsZoomed(hwnd).as_bool();
    let iconic = IsIconic(hwnd).as_bool();
    let style = WINDOW_STYLE(GetWindowLongPtrW(hwnd, GWL_STYLE) as u32);
    let resizable = (style & WS_THICKFRAME).0 != 0;
    let minimizable = (style & WS_MINIMIZEBOX).0 != 0;
    let maximizable = (style & WS_MAXIMIZEBOX).0 != 0;

    enable_menu_item(menu, SC_RESTORE, zoomed || iconic);
    enable_menu_item(menu, SC_MOVE, !zoomed && !iconic);
    enable_menu_item(menu, SC_SIZE, resizable && !zoomed && !iconic);
    enable_menu_item(menu, SC_MINIMIZE, minimizable && !iconic);
    enable_menu_item(menu, SC_MAXIMIZE, maximizable && !zoomed);

    let Some((x, y)) = menu_anchor(hwnd, anchor_top_left) else {
        return;
    };

    let _ = SetForegroundWindow(hwnd);
    let command = TrackPopupMenuEx(menu, (TPM_RETURNCMD | TPM_RIGHTBUTTON).0, x, y, hwnd, None);

    if command.0 != 0 {
        let _ = PostMessageW(
            Some(hwnd),
            WM_SYSCOMMAND,
            WPARAM(command.0 as usize),
            LPARAM(0),
        );
    }
}

unsafe fn menu_anchor(hwnd: HWND, anchor_top_left: bool) -> Option<(i32, i32)> {
    if anchor_top_left {
        let mut rect = RECT::default();
        GetWindowRect(hwnd, &mut rect).ok()?;
        let dpi = GetDpiForWindow(hwnd);
        let scale = if dpi == 0 { 1.0 } else { (dpi as f64) / 96.0 };
        let inset = (8.0 * scale).round() as i32;
        return Some((rect.left + inset, rect.top + inset));
    }

    let mut point = POINT::default();
    GetCursorPos(&mut point).ok()?;
    Some((point.x, point.y))
}

unsafe fn enable_menu_item(menu: HMENU, item: u32, enabled: bool) {
    let flags = MF_BYCOMMAND.0 | if enabled { MF_ENABLED.0 } else { MF_GRAYED.0 };
    let _ = EnableMenuItem(menu, item, MENU_ITEM_FLAGS(flags));
}
