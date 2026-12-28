import { invoke, isTauri } from "@tauri-apps/api/core";
import { CopyIcon, DownloadSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import { handleDialogKeyDown } from "../../lib/dialogKeys";
import type { Certificate } from "./certificates";
import { certificateHeight, certificateWidth, drawCertificate } from "./drawCertificate";

function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The image could not be created."))),
      "image/png",
    ),
  );
}

async function savePng(canvas: HTMLCanvasElement, fileName: string): Promise<string> {
  const blob = await toPng(canvas);
  if (isTauri()) {
    const saved = await invoke<string>("save_certificate", {
      fileName,
      png: Array.from(new Uint8Array(await blob.arrayBuffer())),
    });
    return `Saved ${saved} to Downloads`;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${fileName}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return "Download started";
}

export function CertificateDialog({
  certificate,
  onClose,
}: {
  certificate: Certificate;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isError?: boolean } | null>(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  useEffect(() => {
    drawCertificate(canvasRef.current!, certificate).then(
      () => setReady(true),
      () => setFeedback({ message: "The certificate could not be drawn.", isError: true }),
    );
  }, [certificate]);

  async function save() {
    try {
      setFeedback({ message: await savePng(canvasRef.current!, certificate.fileName) });
    } catch (error) {
      setFeedback({
        message: typeof error === "string" ? error : "The certificate could not be saved.",
        isError: true,
      });
    }
  }

  async function copy() {
    try {
      // The promise goes in unresolved: WebKit only allows a write that starts in the click itself.
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": toPng(canvasRef.current!) }),
      ]);
      setFeedback({ message: "Image copied" });
    } catch {
      setFeedback({ message: "The image could not be copied. Save it instead.", isError: true });
    }
  }

  return (
    <div className="leetcode-dialog-backdrop">
      <section
        className="leetcode-dialog certificate-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-dialog-title"
        onKeyDown={(event) => handleDialogKeyDown(event, onClose)}
      >
        <div className="leetcode-dialog-copy">
          <h2 id="certificate-dialog-title">Your certificate</h2>
        </div>
        <Button
          ref={closeRef}
          className="leetcode-dialog-close"
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Close"
          title="Close"
          onClick={onClose}
        >
          <XIcon size={15} aria-hidden="true" />
        </Button>
        <canvas
          ref={canvasRef}
          width={certificateWidth}
          height={certificateHeight}
          role="img"
          aria-label={`${certificate.title}. ${certificate.name}. ${certificate.result}. ${certificate.date}. IoT Lab, KIIT.`}
        />
        <div className="leetcode-dialog-actions">
          <span
            className={`leetcode-dialog-feedback${feedback?.isError ? " is-error" : ""}`}
            role={feedback?.isError ? "alert" : "status"}
          >
            {feedback?.message}
          </span>
          <Button type="button" variant="secondary" disabled={!ready} onClick={() => void copy()}>
            <CopyIcon size={15} aria-hidden="true" />
            Copy image
          </Button>
          <Button type="button" variant="primary" disabled={!ready} onClick={() => void save()}>
            <DownloadSimpleIcon size={15} aria-hidden="true" />
            Save as PNG
          </Button>
        </div>
      </section>
    </div>
  );
}
