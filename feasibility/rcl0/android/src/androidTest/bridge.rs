#![no_std]

// Test only. Confirm the ABI transports the aggregate byte budget without truncation.
#[unsafe(no_mangle)]
pub extern "system" fn Java_org_recall_probe_BridgeTest_remaining(
    _env: *mut core::ffi::c_void,
    _this: *mut core::ffi::c_void,
    used: i32,
) -> i32 {
    match used {
        0..=524288 => 524288 - used,
        _ => -1,
    }
}
