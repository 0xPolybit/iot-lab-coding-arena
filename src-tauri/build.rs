fn main() {
    // tauri-build does not track the icon files, so without these lines an icon change never
    // reaches the executable or the window icon until something else forces a rebuild.
    println!("cargo:rerun-if-changed=icons/icon.png");
    println!("cargo:rerun-if-changed=icons/icon.ico");
    tauri_build::build()
}
