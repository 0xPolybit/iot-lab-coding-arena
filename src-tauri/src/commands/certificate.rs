use std::fs::OpenOptions;
use std::io::{ErrorKind, Write};
use std::path::Path;
use tauri::{AppHandle, Manager};

const MAX_PNG_BYTES: usize = 10 * 1024 * 1024;

/// Saves a certificate to the Downloads folder and returns the name of the new file.
#[tauri::command]
pub async fn save_certificate(
    app: AppHandle,
    file_name: String,
    png: Vec<u8>,
) -> Result<String, String> {
    let downloads = app
        .path()
        .download_dir()
        .map_err(|_| "Your Downloads folder could not be found.".to_string())?;
    save_png(&downloads, &file_name, &png)
}

fn save_png(folder: &Path, file_name: &str, png: &[u8]) -> Result<String, String> {
    // The name comes from the page, so it must not be able to leave the folder.
    if file_name.is_empty()
        || file_name.len() > 80
        || !file_name
            .bytes()
            .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || byte == b'-')
    {
        return Err("The certificate file name is not valid.".into());
    }
    if !png.starts_with(b"\x89PNG\r\n\x1a\n") || png.len() > MAX_PNG_BYTES {
        return Err("The certificate image is not valid.".into());
    }
    for copy in 1..=100 {
        let name = match copy {
            1 => format!("{file_name}.png"),
            _ => format!("{file_name} ({copy}).png"),
        };
        // create_new never replaces a file that is already there.
        match OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(folder.join(&name))
        {
            Ok(mut file) => {
                return file
                    .write_all(png)
                    .map(|()| name)
                    .map_err(|error| format!("The certificate could not be saved: {error}"))
            }
            Err(error) if error.kind() == ErrorKind::AlreadyExists => {}
            Err(error) => return Err(format!("The certificate could not be saved: {error}")),
        }
    }
    Err("Your Downloads folder already has 100 copies of this certificate.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::runner::TemporaryWorkspace;

    #[test]
    fn saves_new_files_only_inside_the_folder() {
        let workspace = TemporaryWorkspace::new().unwrap();
        let folder = workspace.path();
        let png = b"\x89PNG\r\n\x1a\nfirst";

        assert_eq!(save_png(folder, "adobe", png).unwrap(), "adobe.png");
        let second = save_png(folder, "adobe", b"\x89PNG\r\n\x1a\nsecond").unwrap();
        assert_eq!(second, "adobe (2).png");
        assert_eq!(std::fs::read(folder.join("adobe.png")).unwrap(), png);

        for name in ["", "../adobe", "C:adobe", "a/b", "a\\b", "adobe.exe"] {
            assert!(save_png(folder, name, png).is_err(), "{name}");
        }
        assert!(save_png(folder, "adobe", b"MZ").is_err());
    }
}
