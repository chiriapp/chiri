use std::cell::Cell;
use std::ffi::c_void;
use std::mem::size_of;
use std::sync::atomic::Ordering;
use std::time::{Duration, Instant};

use tauri::Emitter;
use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::{HINSTANCE, HWND, LPARAM, LRESULT, POINT, RECT, WPARAM};
use windows::Win32::Graphics::Gdi::{
    CreateRectRgn, DeleteObject, ScreenToClient, SetWindowRgn, HBRUSH, HGDIOBJ,
};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::UI::Input::KeyboardAndMouse::{
    SendInput, TrackMouseEvent, INPUT, INPUT_MOUSE, MOUSEEVENTF_MOVE, MOUSEINPUT, TME_LEAVE,
    TME_NONCLIENT, TRACKMOUSEEVENT, TRACKMOUSEEVENT_FLAGS,
};
use windows::Win32::UI::WindowsAndMessaging::{
    CreateWindowExW, DefWindowProcW, FindWindowExW, GetClientRect, GetCursorPos,
    GetForegroundWindow, GetWindowLongPtrW, IsZoomed, KillTimer, LoadCursorW, PostMessageW,
    RegisterClassExW, SetCursor, SetTimer, SetWindowLongPtrW, SetWindowPos, ShowWindow,
    CREATESTRUCTW, GWLP_USERDATA, HCURSOR, HICON, HMENU, HTMAXBUTTON, HTTRANSPARENT, HWND_TOP,
    IDC_HAND, SC_MAXIMIZE, SC_RESTORE, SWP_NOACTIVATE, SWP_SHOWWINDOW, SW_HIDE, WM_CREATE,
    WM_NCDESTROY, WM_NCHITTEST, WM_NCLBUTTONDOWN, WM_NCMOUSELEAVE, WM_NCMOUSEMOVE, WM_SETCURSOR,
    WM_SYSCOMMAND, WM_TIMER, WNDCLASSEXW, WNDCLASS_STYLES, WS_CHILD, WS_CLIPSIBLINGS,
    WS_EX_TRANSPARENT, WS_VISIBLE,
};

use super::tooltip::CaptionTooltip;
use super::{
    dpi_scale, CAPTION_BUTTON_HEIGHT, CAPTION_BUTTON_WIDTH, IS_FULLSCREEN, POINTER_CURSOR,
    USE_INTEGRATED_TITLEBAR,
};

const CLASS_NAME: PCWSTR = w!("ChiriCaptionButtons");
const WINDOW_NAME: PCWSTR = w!("ChiriCaptionButtonsWindow");
const CAPTION_HOVER_EVENT: &str = "caption-button-hover";
const WM_MOUSELEAVE: u32 = 0x02A3;
const HOVER_TIMER_ID: usize = 1;
const STATE_POLL_INTERVAL_MS: u32 = 16;
// the maximize button's hover visuals stay CSS-driven while the cursor just
// passes over it; a short dwell swaps to the native maximize hit-test so the
// Windows 11 snap layouts flyout appears
const MAXIMIZE_DWELL_PREHOVER: Duration = Duration::from_millis(60);
const MAXIMIZE_DWELL_ARM: Duration = Duration::from_millis(100);

/// the webview child window receives the mouse hit tests, so the maximize
/// button is backed by an invisible child window layered over it
/// it stays transparent to hit tests while the cursor passes over the button,
/// and only returns HTMAXBUTTON once the cursor dwells on it,
/// which gives the button Windows 11 snap layouts
pub fn install_caption_hit_test(window: &tauri::WebviewWindow) {
    let Ok(parent) = window.hwnd() else {
        return;
    };

    IS_FULLSCREEN.store(window.is_fullscreen().unwrap_or(false), Ordering::Relaxed);

    unsafe {
        if find_overlay(parent).is_some() {
            return;
        }

        if register_overlay_class().is_err() {
            return;
        }

        let data = Box::into_raw(Box::new(MaximizeOverlayData {
            window: window.clone(),
            parent,
            hovered: Cell::new(false),
            inside_since: Cell::new(None),
            armed: Cell::new(false),
            tooltip: CaptionTooltip::default(),
        }));

        let overlay = CreateWindowExW(
            WS_EX_TRANSPARENT,
            CLASS_NAME,
            WINDOW_NAME,
            WS_CHILD | WS_VISIBLE | WS_CLIPSIBLINGS,
            0,
            0,
            1,
            1,
            Some(parent),
            None::<HMENU>,
            GetModuleHandleW(None)
                .ok()
                .map(|module| HINSTANCE(module.0)),
            Some(data as *const c_void),
        );

        let Ok(overlay) = overlay else {
            drop(Box::from_raw(data));
            return;
        };

        apply_overlay_hit_region(overlay, false);
    }

    sync_caption_overlay_hwnd(parent);
}

pub(super) fn sync_caption_overlay_hwnd(parent: HWND) {
    let active =
        USE_INTEGRATED_TITLEBAR.load(Ordering::Relaxed) && !IS_FULLSCREEN.load(Ordering::Relaxed);

    unsafe {
        let Some(overlay) = find_overlay(parent) else {
            return;
        };

        if !active {
            hide_overlay(overlay);
            return;
        }

        let mut client = RECT::default();
        if GetClientRect(parent, &mut client).is_err() {
            return;
        }

        let scale = dpi_scale(parent);
        let button_width = ((CAPTION_BUTTON_WIDTH * scale).round() as i32).max(1);
        let height = ((CAPTION_BUTTON_HEIGHT * scale).round() as i32).max(1);
        let x = client.right - button_width * 2;

        if x < 0 || client.bottom < height {
            hide_overlay(overlay);
            return;
        }

        let _ = SetWindowPos(
            overlay,
            Some(HWND_TOP),
            x,
            0,
            button_width,
            height,
            SWP_NOACTIVATE | SWP_SHOWWINDOW,
        );

        SetTimer(Some(overlay), HOVER_TIMER_ID, STATE_POLL_INTERVAL_MS, None);
        update_overlay_state(overlay);
    }
}

unsafe fn hide_overlay(overlay: HWND) {
    reset_overlay_state(overlay);
    let _ = KillTimer(Some(overlay), HOVER_TIMER_ID);
    let _ = ShowWindow(overlay, SW_HIDE);
}

pub(super) unsafe fn reset_overlay_state(hwnd: HWND) {
    if let Some(data) = overlay_data(hwnd) {
        data.inside_since.set(None);
        set_overlay_armed(hwnd, data, false);
        data.emit_hover(false);
        data.tooltip.reset(data.parent);
    }
}

/// when disarmed the overlay has an empty window region so it is completely
/// excluded from hit tests and the webview receives the mouse directly
unsafe fn apply_overlay_hit_region(hwnd: HWND, armed: bool) {
    if armed {
        let _ = SetWindowRgn(hwnd, None, true);
        return;
    }

    let region = CreateRectRgn(0, 0, 0, 0);
    if SetWindowRgn(hwnd, Some(region), true) == 0 {
        let _ = DeleteObject(HGDIOBJ(region.0));
    }
}

unsafe fn set_overlay_armed(hwnd: HWND, data: &MaximizeOverlayData, armed: bool) {
    if data.armed.get() == armed {
        return;
    }
    data.armed.set(armed);
    apply_overlay_hit_region(hwnd, armed);
    if armed {
        nudge_hit_test();
    }
}

struct MaximizeOverlayData {
    window: tauri::WebviewWindow,
    parent: HWND,
    hovered: Cell<bool>,
    inside_since: Cell<Option<Instant>>,
    armed: Cell<bool>,
    tooltip: CaptionTooltip,
}

impl MaximizeOverlayData {
    fn emit_hover(&self, hovered: bool) {
        if self.hovered.get() == hovered {
            return;
        }
        let payload: Option<&str> = hovered.then_some("maximize");
        if self.window.emit(CAPTION_HOVER_EVENT, payload).is_ok() {
            self.hovered.set(hovered);
        }
    }
}

unsafe fn register_overlay_class() -> Result<(), ()> {
    let class = WNDCLASSEXW {
        cbSize: size_of::<WNDCLASSEXW>() as u32,
        style: WNDCLASS_STYLES::default(),
        lpfnWndProc: Some(overlay_proc),
        cbClsExtra: 0,
        cbWndExtra: 0,
        hInstance: GetModuleHandleW(None)
            .map(|module| HINSTANCE(module.0))
            .map_err(|_| ())?,
        hIcon: HICON::default(),
        hCursor: HCURSOR::default(),
        hbrBackground: HBRUSH::default(),
        lpszMenuName: PCWSTR::null(),
        lpszClassName: CLASS_NAME,
        hIconSm: HICON::default(),
    };

    if RegisterClassExW(&class) == 0 {
        return Err(());
    }

    Ok(())
}

pub(super) unsafe fn find_overlay(parent: HWND) -> Option<HWND> {
    FindWindowExW(Some(parent), None, CLASS_NAME, WINDOW_NAME).ok()
}

unsafe fn overlay_data(hwnd: HWND) -> Option<&'static MaximizeOverlayData> {
    let data = GetWindowLongPtrW(hwnd, GWLP_USERDATA) as *const MaximizeOverlayData;
    (!data.is_null()).then(|| &*data)
}

unsafe fn cursor_inside_overlay(hwnd: HWND) -> bool {
    let Some(data) = overlay_data(hwnd) else {
        return false;
    };
    if GetForegroundWindow() != data.parent {
        return false;
    }

    let mut point = POINT::default();
    if GetCursorPos(&mut point).is_err() || !ScreenToClient(hwnd, &mut point).as_bool() {
        return false;
    }

    let mut rect = RECT::default();
    if GetClientRect(hwnd, &mut rect).is_err() {
        return false;
    }

    point.x >= 0 && point.x < rect.right && point.y >= 0 && point.y < rect.bottom
}

unsafe fn update_overlay_state(hwnd: HWND) {
    let Some(data) = overlay_data(hwnd) else {
        return;
    };

    if !cursor_inside_overlay(hwnd) {
        data.inside_since.set(None);
        set_overlay_armed(hwnd, data, false);
        data.emit_hover(false);
        return;
    }

    let now = Instant::now();
    let Some(inside_since) = data.inside_since.get() else {
        data.inside_since.set(Some(now));
        data.emit_hover(false);
        return;
    };

    let dwell = now.saturating_duration_since(inside_since);

    // the webview still owns hover and clicks at this point; switching the
    // state-driven highlight on before arming the hit-test keeps the fill
    // steady when the webview stops receiving hover events
    if dwell >= MAXIMIZE_DWELL_PREHOVER && !data.armed.get() {
        data.emit_hover(true);
    }

    if dwell >= MAXIMIZE_DWELL_ARM && !data.armed.get() {
        set_overlay_armed(hwnd, data, true);
    }
}

unsafe fn update_caption_tooltip(hwnd: HWND) {
    if let Some(data) = overlay_data(hwnd) {
        data.tooltip.update(data.parent, data.armed.get());
    }
}

unsafe fn nudge_hit_test() {
    let input = INPUT {
        r#type: INPUT_MOUSE,
        Anonymous: windows::Win32::UI::Input::KeyboardAndMouse::INPUT_0 {
            mi: MOUSEINPUT {
                dx: 0,
                dy: 0,
                mouseData: 0,
                dwFlags: MOUSEEVENTF_MOVE,
                time: 0,
                dwExtraInfo: 0,
            },
        },
    };
    SendInput(&[input], size_of::<INPUT>() as i32);
}

unsafe fn toggle_maximize(parent: HWND) {
    let command = if IsZoomed(parent).as_bool() {
        SC_RESTORE
    } else {
        SC_MAXIMIZE
    };
    let _ = PostMessageW(
        Some(parent),
        WM_SYSCOMMAND,
        WPARAM(command as usize),
        LPARAM(0),
    );
}

unsafe fn track_mouse_leave(hwnd: HWND) {
    let flags = TRACKMOUSEEVENT_FLAGS(TME_LEAVE.0 | TME_NONCLIENT.0);
    let mut track = TRACKMOUSEEVENT {
        cbSize: size_of::<TRACKMOUSEEVENT>() as u32,
        dwFlags: flags,
        hwndTrack: hwnd,
        dwHoverTime: u32::MAX,
    };
    let _ = TrackMouseEvent(&mut track);
}

unsafe extern "system" fn overlay_proc(
    hwnd: HWND,
    msg: u32,
    wparam: WPARAM,
    lparam: LPARAM,
) -> LRESULT {
    match msg {
        WM_CREATE => {
            let create = lparam.0 as *const CREATESTRUCTW;
            let data = (*create).lpCreateParams as *mut MaximizeOverlayData;
            SetWindowLongPtrW(hwnd, GWLP_USERDATA, data as isize);
        }
        WM_NCDESTROY => {
            let _ = KillTimer(Some(hwnd), HOVER_TIMER_ID);
            let data = GetWindowLongPtrW(hwnd, GWLP_USERDATA) as *mut MaximizeOverlayData;
            if !data.is_null() {
                (*data).tooltip.destroy();
                SetWindowLongPtrW(hwnd, GWLP_USERDATA, 0);
                drop(Box::from_raw(data));
            }
        }
        WM_NCHITTEST => {
            if let Some(data) = overlay_data(hwnd) {
                if data.armed.get() {
                    return LRESULT(HTMAXBUTTON as isize);
                }
            }
            return LRESULT(HTTRANSPARENT as isize);
        }
        WM_NCLBUTTONDOWN => {
            if let Some(data) = overlay_data(hwnd) {
                if data.armed.get() && wparam.0 as u32 == HTMAXBUTTON {
                    toggle_maximize(data.parent);
                    return LRESULT(0);
                }
            }
        }
        WM_NCMOUSEMOVE => {
            update_overlay_state(hwnd);
            track_mouse_leave(hwnd);
        }
        WM_SETCURSOR => {
            if let Some(data) = overlay_data(hwnd) {
                if data.armed.get() && POINTER_CURSOR.load(Ordering::Relaxed) {
                    if let Ok(cursor) = LoadCursorW(None, IDC_HAND) {
                        SetCursor(Some(cursor));
                        return LRESULT(1);
                    }
                }
            }
        }
        WM_NCMOUSELEAVE | WM_MOUSELEAVE => {
            update_overlay_state(hwnd);
            update_caption_tooltip(hwnd);
        }
        WM_TIMER if wparam.0 == HOVER_TIMER_ID => {
            update_overlay_state(hwnd);
            update_caption_tooltip(hwnd);
        }
        _ => {}
    }

    DefWindowProcW(hwnd, msg, wparam, lparam)
}
