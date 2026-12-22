"use client";

import {
  CloudUpload,
  FileText,
  Info,
  Loader2,
  MessageSquare,
  ReceiptText,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

import { Button } from "@/components/ui/Button";
import {
  PARSE_INPUT_COPY,
  RECEIPT_UPLOAD_CONSTRAINTS,
  SAMPLE_SMS_ITEMS,
  type SmartParseMode,
} from "@/lib/constants/smart-parse";
import { cn } from "@/lib/utils/format";

export interface ParseInputPanelProps {
  mode: SmartParseMode;
  onModeChange: (mode: SmartParseMode) => void;
  rawText: string;
  onRawTextChange: (text: string) => void;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  extracting: boolean;
  onExtract: () => void;
}

function isAllowedReceiptFile(file: File): boolean {
  const type = file.type.toLowerCase();
  if (
    type.startsWith("image/") ||
    type === "application/pdf" ||
    type === "text/plain"
  ) {
    return true;
  }
  const lowerName = file.name.toLowerCase();
  return (
    lowerName.endsWith(".png") ||
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg") ||
    lowerName.endsWith(".webp") ||
    lowerName.endsWith(".pdf") ||
    lowerName.endsWith(".txt")
  );
}

export function ParseInputPanel({
  mode,
  onModeChange,
  rawText,
  onRawTextChange,
  selectedFile,
  onFileSelect,
  extracting,
  onExtract,
}: ParseInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSelectFile = (file: File | null) => {
    setLocalError(null);
    if (!file) {
      onFileSelect(null);
      return;
    }
    if (!isAllowedReceiptFile(file)) {
      setLocalError(PARSE_INPUT_COPY.invalidFileTypeError);
      return;
    }
    if (file.size > RECEIPT_UPLOAD_CONSTRAINTS.maxBytes) {
      setLocalError(PARSE_INPUT_COPY.fileTooLargeError);
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    validateAndSelectFile(file);
  };

  const handleExtractClick = () => {
    setLocalError(null);
    if (mode === "sms" && !rawText.trim()) {
      setLocalError(PARSE_INPUT_COPY.emptySmsError);
      return;
    }
    if (mode === "receipt" && !selectedFile) {
      setLocalError(PARSE_INPUT_COPY.emptyFileError);
      return;
    }
    onExtract();
  };

  return (
    <section
      aria-label={PARSE_INPUT_COPY.title}
      className="flex h-full flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-5 shadow-sm lg:p-6"
    >
      <div className="flex flex-col gap-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-on-surface">
              {PARSE_INPUT_COPY.title}
            </h2>
            <p className="mt-0.5 text-[13px] text-on-surface-subtle">
              {PARSE_INPUT_COPY.subtitle}
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
        </header>

        {/* Segmented Tabs */}
        <div
          role="tablist"
          aria-label={PARSE_INPUT_COPY.tabListAriaLabel}
          className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sms"}
            onClick={() => {
              setLocalError(null);
              onModeChange("sms");
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer",
              mode === "sms"
                ? "bg-surface text-on-surface shadow-sm"
                : "text-on-surface-muted hover:text-on-surface",
            )}
          >
            <MessageSquare
              className={cn("h-4 w-4", mode === "sms" && "text-primary-text")}
              aria-hidden="true"
            />
            <span>{PARSE_INPUT_COPY.tabSms}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "receipt"}
            onClick={() => {
              setLocalError(null);
              onModeChange("receipt");
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer",
              mode === "receipt"
                ? "bg-surface text-on-surface shadow-sm"
                : "text-on-surface-muted hover:text-on-surface",
            )}
          >
            <ReceiptText
              className={cn(
                "h-4 w-4",
                mode === "receipt" && "text-primary-text",
              )}
              aria-hidden="true"
            />
            <span>{PARSE_INPUT_COPY.tabReceipt}</span>
          </button>
        </div>

        {mode === "sms" ? (
          <div role="tabpanel" className="flex flex-col gap-3">
            <label
              htmlFor="sms-input"
              className="text-xs font-medium text-on-surface-muted"
            >
              {PARSE_INPUT_COPY.smsLabel}
            </label>
            <textarea
              id="sms-input"
              rows={6}
              value={rawText}
              placeholder={PARSE_INPUT_COPY.smsPlaceholder}
              onChange={(event) => {
                setLocalError(null);
                onRawTextChange(event.target.value);
              }}
              className="w-full resize-none rounded-lg border border-border bg-surface-subtle p-3.5 text-sm leading-relaxed text-on-surface tabular-nums placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />

            {/* Clickable Sample Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-on-surface-subtle">
                {PARSE_INPUT_COPY.samplesLabel}:
              </span>
              {SAMPLE_SMS_ITEMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setLocalError(null);
                    onRawTextChange(sample.text);
                  }}
                  className="rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-medium text-on-surface-muted transition-colors duration-150 hover:border-primary/40 hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div role="tabpanel" className="flex flex-col gap-3">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-10 text-center transition-colors duration-150",
                dragging
                  ? "border-primary bg-primary-container/40"
                  : "border-border bg-surface-subtle",
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <CloudUpload className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-on-surface">
                  {PARSE_INPUT_COPY.dropTitle}
                </p>
                <p className="text-[13px] text-on-surface-subtle">
                  {PARSE_INPUT_COPY.dropSubtitle}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={RECEIPT_UPLOAD_CONSTRAINTS.accept}
                onChange={(event) =>
                  validateAndSelectFile(event.target.files?.[0] ?? null)
                }
                className="hidden"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                {PARSE_INPUT_COPY.chooseFile}
              </Button>
            </div>

            {selectedFile ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    className="h-4 w-4 shrink-0 text-primary-text"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-on-surface">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-on-surface-subtle tabular-nums">
                      {Math.max(1, Math.round(selectedFile.size / 1024))} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={PARSE_INPUT_COPY.removeFile}
                  onClick={() => {
                    onFileSelect(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : null}
          </div>
        )}

        {localError ? (
          <p className="text-xs font-medium text-danger" role="alert">
            {localError}
          </p>
        ) : null}

        <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface-subtle px-3 py-2.5">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-on-surface-subtle"
            aria-hidden="true"
          />
          <p className="text-[13px] text-on-surface-subtle">
            {PARSE_INPUT_COPY.infoText}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-end border-t border-border-subtle pt-4">
        <Button
          variant="primary"
          disabled={extracting}
          onClick={handleExtractClick}
          className="w-full sm:w-auto"
        >
          {extracting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Zap className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {extracting
              ? PARSE_INPUT_COPY.extracting
              : PARSE_INPUT_COPY.extractButton}
          </span>
        </Button>
      </footer>
    </section>
  );
}
