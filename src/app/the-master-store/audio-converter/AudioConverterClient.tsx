'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  LuArrowLeft,
  LuAudioWaveform,
  LuCheck,
  LuChevronDown,
  LuDownload,
  LuFileAudio,
  LuLoaderCircle,
  LuPause,
  LuPlay,
  LuPlus,
  LuRefreshCw,
  LuShieldCheck,
  LuSlidersHorizontal,
  LuSparkles,
  LuTrash2,
  LuUpload,
  LuVolume2,
  LuX,
  LuZap,
} from 'react-icons/lu';
import {
  ACCEPTED_AUDIO_EXTENSIONS,
  FORMAT_META,
  type ChannelMode,
  type ConversionOptions,
  type ConversionResult,
  type Mp3Bitrate,
  type OutputFormat,
  type SampleRateOption,
  convertAudioFile,
  detectSourceFormatLabel,
  formatBytes,
  formatDuration,
} from '@/lib/audio-converter';

type ItemStatus = 'idle' | 'converting' | 'done' | 'error';

interface QueueItem {
  id: string;
  file: File;
  sourceUrl: string;
  sourceLabel: string;
  status: ItemStatus;
  progress: number;
  stage: string;
  result?: ConversionResult;
  convertedFormat?: OutputFormat;
  error?: string;
}

const OUTPUT_FORMATS: OutputFormat[] = ['mp3', 'wav', 'ogg', 'aiff'];
const BITRATES: { value: Mp3Bitrate; label: string; hint: string }[] = [
  { value: 128, label: '128 kbps', hint: 'Compact' },
  { value: 192, label: '192 kbps', hint: 'Balanced' },
  { value: 256, label: '256 kbps', hint: 'High' },
  { value: 320, label: '320 kbps', hint: 'Studio' },
];

const QUICK_PRESETS: {
  id: string;
  label: string;
  options: ConversionOptions;
}[] = [
  {
    id: 'whatsapp-mp3',
    label: 'WhatsApp to MP3',
    options: { format: 'mp3', bitrate: 192, channels: 'original', sampleRate: 'original', normalize: false },
  },
  {
    id: 'voice-compact',
    label: 'Voice Compact MP3',
    options: { format: 'mp3', bitrate: 128, channels: 'mono', sampleRate: 'original', normalize: true },
  },
  {
    id: 'studio-mp3',
    label: 'Studio MP3 (320k)',
    options: { format: 'mp3', bitrate: 320, channels: 'original', sampleRate: 'original', normalize: false },
  },
  {
    id: 'lossless-wav',
    label: 'Lossless WAV',
    options: { format: 'wav', bitrate: 192, channels: 'original', sampleRate: 'original', normalize: false },
  },
];

const SUPPORTED_INPUT_BADGES = ['OPUS', 'OGG', 'M4A', 'AAC', 'MP3', 'WAV', 'FLAC', 'WEBM', 'MP4'];

function triggerDownload(url: string, fileName: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function AudioConverterClient() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [options, setOptions] = useState<ConversionOptions>({
    format: 'mp3',
    bitrate: 192,
    channels: 'original',
    sampleRate: 'original',
    normalize: false,
  });
  const [activePreset, setActivePreset] = useState<string>('whatsapp-mp3');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isBatchConverting, setIsBatchConverting] = useState(false);

  // Shared single audio player so only one track plays at a time
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null); // `${itemId}:src` or `${itemId}:out`

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemsRef = useRef<QueueItem[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Revoke all object URLs on unmount only
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.sourceUrl);
        if (item.result?.url) URL.revokeObjectURL(item.result.url);
      }
    };
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingKey(null);
  }, []);

  const togglePlay = useCallback(
    (key: string, url: string) => {
      if (playingKey === key) {
        stopAudio();
        return;
      }
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.addEventListener('ended', () => setPlayingKey(null));
        audioRef.current.addEventListener('error', () => setPlayingKey(null));
      }
      audioRef.current.pause();
      audioRef.current.src = url;
      audioRef.current
        .play()
        .then(() => setPlayingKey(key))
        .catch(() => setPlayingKey(null));
    },
    [playingKey, stopAudio],
  );

  const addFiles = useCallback((fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const newItems: QueueItem[] = incoming.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      sourceUrl: URL.createObjectURL(file),
      sourceLabel: detectSourceFormatLabel(file),
      status: 'idle',
      progress: 0,
      stage: 'Ready to convert',
    }));

    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const removeItem = useCallback(
    (id: string) => {
      if (playingKey?.startsWith(`${id}:`)) {
        stopAudio();
      }
      setItems((prev) => {
        const target = prev.find((it) => it.id === id);
        if (target) {
          URL.revokeObjectURL(target.sourceUrl);
          if (target.result?.url) URL.revokeObjectURL(target.result.url);
        }
        return prev.filter((it) => it.id !== id);
      });
    },
    [playingKey, stopAudio],
  );

  const clearAll = useCallback(() => {
    stopAudio();
    setItems((prev) => {
      for (const it of prev) {
        URL.revokeObjectURL(it.sourceUrl);
        if (it.result?.url) URL.revokeObjectURL(it.result.url);
      }
      return [];
    });
  }, [stopAudio]);

  const applyPreset = (presetId: string) => {
    const preset = QUICK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setOptions({ ...preset.options });
  };

  const updateOptions = (patch: Partial<ConversionOptions>) => {
    setActivePreset('');
    setOptions((prev) => ({ ...prev, ...patch }));
  };

  const convertSingle = useCallback(
    async (id: string, opts: ConversionOptions) => {
      const target = itemsRef.current.find((it) => it.id === id);
      if (!target) return;

      // Revoke previous converted URL if re-converting
      if (target.result?.url) {
        if (playingKey === `${id}:out`) stopAudio();
        URL.revokeObjectURL(target.result.url);
      }

      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, status: 'converting', progress: 5, stage: 'Starting...', error: undefined, result: undefined }
            : it,
        ),
      );

      try {
        const result = await convertAudioFile(target.file, opts, (pct, stage) => {
          setItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, progress: pct, stage } : it)),
          );
        });

        setItems((prev) =>
          prev.map((it) =>
            it.id === id
              ? {
                  ...it,
                  status: 'done',
                  progress: 100,
                  stage: 'Converted',
                  result,
                  convertedFormat: opts.format,
                  error: undefined,
                }
              : it,
          ),
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Conversion failed.';
        setItems((prev) =>
          prev.map((it) =>
            it.id === id
              ? { ...it, status: 'error', progress: 0, stage: 'Failed', error: message }
              : it,
          ),
        );
      }
    },
    [playingKey, stopAudio],
  );

  const convertAll = async () => {
    if (isBatchConverting) return;
    const pending = itemsRef.current.filter(
      (it) => it.status === 'idle' || it.status === 'error' || it.convertedFormat !== options.format,
    );
    if (pending.length === 0) return;

    setIsBatchConverting(true);
    try {
      for (const item of pending) {
        // Ensure item wasn't removed mid-batch
        if (!itemsRef.current.some((cur) => cur.id === item.id)) continue;
        await convertSingle(item.id, options);
      }
    } finally {
      setIsBatchConverting(false);
    }
  };

  const downloadAll = () => {
    const doneItems = items.filter((it) => it.status === 'done' && it.result);
    doneItems.forEach((it, idx) => {
      if (!it.result) return;
      setTimeout(() => {
        if (it.result) triggerDownload(it.result.url, it.result.fileName);
      }, idx * 180);
    });
  };

  const pendingCount = useMemo(
    () =>
      items.filter(
        (it) => it.status === 'idle' || it.status === 'error' || it.convertedFormat !== options.format,
      ).length,
    [items, options.format],
  );
  const doneCount = useMemo(() => items.filter((it) => it.status === 'done' && it.result).length, [items]);
  const formatMeta = FORMAT_META[options.format];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0A1128] text-slate-100">
      {/* Ambient glows + subtle tech grid matching The Master Store */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(0,210,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(0,210,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      <div className="pointer-events-none absolute -left-36 top-16 h-[24rem] w-[24rem] rounded-full bg-[#00D2FF]/15 blur-[120px]" />
      <div className="pointer-events-none absolute -right-36 top-64 h-[22rem] w-[22rem] rounded-full bg-[#FF7A00]/12 blur-[120px]" />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#0A1128]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/the-master-store"
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/[0.1] hover:text-white"
          >
            <LuArrowLeft className="h-3.5 w-3.5 text-[#00D2FF]" />
            The Master Store
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
            <LuShieldCheck className="h-3.5 w-3.5" />
            100% Private &middot; Offline in Browser
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
        {/* Hero */}
        <section className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00D2FF] via-[#00A8E8] to-[#0066FF] text-white shadow-[0_10px_30px_-6px_rgba(0,210,255,0.65)] ring-1 ring-white/25">
            <LuAudioWaveform className="h-7 w-7" aria-hidden />
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Audio Format Converter
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Convert WhatsApp voice notes (<code className="text-[#7FE7FF]">.opus</code>,{' '}
            <code className="text-[#7FE7FF]">.ogg</code>, <code className="text-[#7FE7FF]">.m4a</code>,{' '}
            <code className="text-[#7FE7FF]">.aac</code>) and any audio file into{' '}
            <strong className="font-semibold text-white">MP3, WAV, OGG, or AIFF</strong> in seconds.
          </p>

          {/* Quick Presets */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {QUICK_PRESETS.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#00D2FF] text-[#0A1128] shadow-[0_0_20px_-4px_rgba(0,210,255,0.85)]'
                      : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  <LuSparkles className="h-3.5 w-3.5" aria-hidden />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Workspace Card */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-b from-white/[0.07] to-white/[0.025] p-5 shadow-[0_24px_70px_-24px_rgba(0,210,255,0.28)] backdrop-blur-xl sm:p-7">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_AUDIO_EXTENSIONS}
            onChange={handleInputChange}
            className="hidden"
          />

          {/* Dropzone */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition duration-200 sm:py-11 ${
              isDragging
                ? 'border-[#00D2FF] bg-[#00D2FF]/10 shadow-[0_0_36px_-8px_rgba(0,210,255,0.65)]'
                : 'border-white/15 bg-[#0A1128]/50 hover:border-[#00D2FF]/60 hover:bg-[#00D2FF]/[0.04]'
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D2FF]/15 text-[#00D2FF] ring-1 ring-[#00D2FF]/30 transition duration-200 group-hover:scale-105">
              <LuUpload className="h-6 w-6" aria-hidden />
            </div>
            <p className="mt-4 text-base font-bold text-white sm:text-lg">
              Drop audio files here, or click to browse
            </p>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Select one or multiple files &mdash; including WhatsApp voice notes and video audio tracks
            </p>

            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#3FE0FF] to-[#00A8E8] px-6 py-2.5 text-sm font-extrabold text-[#0A1128] shadow-[0_6px_22px_-6px_rgba(0,210,255,0.9)] transition group-hover:brightness-110">
              <LuPlus className="h-4 w-4" />
              Choose Audio Files
            </span>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              {SUPPORTED_INPUT_BADGES.map((fmt) => (
                <span
                  key={fmt}
                  className="rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-400 ring-1 ring-white/[0.08]"
                >
                  .{fmt.toLowerCase()}
                </span>
              ))}
            </div>
          </div>

          {/* Output Format & Quality Controls */}
          <div className="mt-6 space-y-5 border-t border-white/[0.07] pt-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Convert To Format
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {OUTPUT_FORMATS.map((fmt) => {
                  const meta = FORMAT_META[fmt];
                  const selected = options.format === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => updateOptions({ format: fmt })}
                      className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-[#00D2FF] bg-[#00D2FF]/12 shadow-[0_0_24px_-8px_rgba(0,210,255,0.75)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className={`text-base font-black ${selected ? 'text-[#7FE7FF]' : 'text-white'}`}>
                          {meta.label}
                        </span>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00D2FF] text-[#0A1128]">
                            <LuCheck className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-1 text-[11px] text-slate-400">{meta.tagline}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality Row (shown for MP3 and OGG) */}
            {formatMeta.supportsBitrate && (
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Audio Quality
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {BITRATES.map((b) => {
                    const selected = options.bitrate === b.value;
                    return (
                      <button
                        key={b.value}
                        type="button"
                        onClick={() => updateOptions({ bitrate: b.value })}
                        className={`rounded-xl px-3 py-2 text-center transition ${
                          selected
                            ? 'bg-[#FF7A00] text-white shadow-[0_0_18px_-4px_rgba(255,122,0,0.8)]'
                            : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.1] hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-bold">{b.label}</div>
                        <div className={`text-[10px] ${selected ? 'text-white/85' : 'text-slate-400'}`}>
                          {b.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Collapsible Advanced Options */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7FE7FF] transition hover:text-white"
              >
                <LuSlidersHorizontal className="h-3.5 w-3.5" />
                Advanced Options (Channels, Sample Rate, Volume Boost)
                <LuChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
                />
              </button>

              {showAdvanced && (
                <div className="mt-3 grid gap-4 rounded-2xl border border-white/[0.08] bg-[#0A1128]/60 p-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="audio-channels"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                    >
                      Channels
                    </label>
                    <select
                      id="audio-channels"
                      value={options.channels}
                      onChange={(e) => updateOptions({ channels: e.target.value as ChannelMode })}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111A38] px-3 py-2 text-xs font-medium text-white outline-none focus:border-[#00D2FF]"
                    >
                      <option value="original">Keep Original</option>
                      <option value="mono">Mono (Smaller Voice File)</option>
                      <option value="stereo">Stereo (2 Channels)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="audio-samplerate"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                    >
                      Sample Rate
                    </label>
                    <select
                      id="audio-samplerate"
                      value={String(options.sampleRate)}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateOptions({
                          sampleRate: v === 'original' ? 'original' : (Number(v) as SampleRateOption),
                        });
                      }}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111A38] px-3 py-2 text-xs font-medium text-white outline-none focus:border-[#00D2FF]"
                    >
                      <option value="original">Keep Original</option>
                      <option value="22050">22.05 kHz (Voice Compact)</option>
                      <option value="44100">44.1 kHz (CD Standard)</option>
                      <option value="48000">48 kHz (Video Standard)</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <label className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#111A38] px-3 py-2">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                        <LuVolume2 className="h-3.5 w-3.5 text-[#00D2FF]" />
                        Boost Quiet Audio
                      </span>
                      <input
                        type="checkbox"
                        checked={Boolean(options.normalize)}
                        onChange={(e) => updateOptions({ normalize: e.target.checked })}
                        className="h-4 w-4 accent-[#00D2FF]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Queue & Action Bar */}
          {items.length > 0 && (
            <div className="mt-7 border-t border-white/[0.08] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    {items.length} {items.length === 1 ? 'File' : 'Files'} Selected
                  </h2>
                  <p className="text-xs text-slate-400">
                    {doneCount > 0 ? `${doneCount} converted` : 'Ready to convert'} &middot; Target:{' '}
                    <span className="font-semibold text-[#7FE7FF]">{formatMeta.label}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBatchConverting}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/[0.12] disabled:opacity-50"
                  >
                    <LuPlus className="h-3.5 w-3.5" />
                    Add More
                  </button>

                  <button
                    type="button"
                    onClick={clearAll}
                    disabled={isBatchConverting}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-rose-500/20 hover:text-rose-200 disabled:opacity-50"
                  >
                    <LuTrash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>

                  {doneCount > 1 && (
                    <button
                      type="button"
                      onClick={downloadAll}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-[#062019] shadow-[0_6px_20px_-6px_rgba(16,185,129,0.85)] transition hover:brightness-110"
                    >
                      <LuDownload className="h-3.5 w-3.5" />
                      Download All ({doneCount})
                    </button>
                  )}

                  {pendingCount > 0 && (
                    <button
                      type="button"
                      onClick={convertAll}
                      disabled={isBatchConverting}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#3FE0FF] to-[#00A8E8] px-5 py-2 text-xs font-extrabold uppercase tracking-wide text-[#0A1128] shadow-[0_6px_22px_-6px_rgba(0,210,255,0.95)] transition hover:brightness-110 disabled:opacity-60"
                    >
                      {isBatchConverting ? (
                        <>
                          <LuLoaderCircle className="h-4 w-4 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        <>
                          <LuZap className="h-4 w-4" />
                          Convert {pendingCount > 1 ? `All (${pendingCount})` : ''} to {formatMeta.label}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* File Cards */}
              <ul className="mt-4 space-y-3">
                {items.map((item) => {
                  const isPlayingSrc = playingKey === `${item.id}:src`;
                  const isPlayingOut = playingKey === `${item.id}:out`;
                  const formatChangedSinceDone =
                    item.status === 'done' && item.convertedFormat !== options.format;

                  return (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-white/[0.09] bg-[#0A1128]/70 p-4 transition hover:border-white/20"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Left info */}
                        <div className="flex min-w-0 items-start gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              item.status === 'done' && item.result
                                ? togglePlay(`${item.id}:out`, item.result.url)
                                : togglePlay(`${item.id}:src`, item.sourceUrl)
                            }
                            aria-label={
                              isPlayingSrc || isPlayingOut ? `Pause ${item.file.name}` : `Play ${item.file.name}`
                            }
                            title={item.status === 'done' ? 'Play converted audio' : 'Preview original audio'}
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                              isPlayingSrc || isPlayingOut
                                ? 'bg-[#00D2FF] text-[#0A1128] shadow-[0_0_20px_-4px_rgba(0,210,255,0.9)]'
                                : 'bg-white/[0.07] text-[#7FE7FF] ring-1 ring-white/10 hover:bg-white/[0.14]'
                            }`}
                          >
                            {isPlayingSrc || isPlayingOut ? (
                              <LuPause className="h-5 w-5" />
                            ) : (
                              <LuPlay className="h-5 w-5 translate-x-0.5" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white" title={item.file.name}>
                              {item.status === 'done' && item.result ? item.result.fileName : item.file.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                              <span className="rounded-md bg-[#FF7A00]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FFA552] ring-1 ring-[#FF7A00]/30">
                                {item.sourceLabel}
                              </span>
                              <span>{formatBytes(item.file.size)}</span>
                              {item.status === 'done' && item.result && (
                                <>
                                  <span className="text-slate-600">&rarr;</span>
                                  <span className="rounded-md bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                                    {FORMAT_META[item.convertedFormat ?? options.format].label}
                                  </span>
                                  <span className="font-semibold text-emerald-300">
                                    {formatBytes(item.result.sizeBytes)}
                                  </span>
                                  <span>&middot; {formatDuration(item.result.durationSeconds)}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right actions */}
                        <div className="flex shrink-0 items-center justify-end gap-2">
                          {item.status === 'idle' && (
                            <button
                              type="button"
                              onClick={() => convertSingle(item.id, options)}
                              disabled={isBatchConverting}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#00D2FF]/15 px-3.5 py-1.5 text-xs font-bold text-[#7FE7FF] ring-1 ring-[#00D2FF]/35 transition hover:bg-[#00D2FF] hover:text-[#0A1128] disabled:opacity-50"
                            >
                              <LuZap className="h-3.5 w-3.5" />
                              Convert
                            </button>
                          )}

                          {item.status === 'converting' && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00D2FF]/10 px-3 py-1.5 text-xs font-semibold text-[#7FE7FF]">
                              <LuLoaderCircle className="h-3.5 w-3.5 animate-spin" />
                              {item.progress}%
                            </span>
                          )}

                          {item.status === 'done' && item.result && (
                            <>
                              {formatChangedSinceDone && (
                                <button
                                  type="button"
                                  onClick={() => convertSingle(item.id, options)}
                                  disabled={isBatchConverting}
                                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/[0.12]"
                                >
                                  <LuRefreshCw className="h-3.5 w-3.5" />
                                  To {formatMeta.label}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  item.result && triggerDownload(item.result.url, item.result.fileName)
                                }
                                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-1.5 text-xs font-extrabold text-[#062019] shadow-[0_4px_18px_-4px_rgba(52,211,153,0.85)] transition hover:brightness-110"
                              >
                                <LuDownload className="h-3.5 w-3.5" />
                                Download
                              </button>
                            </>
                          )}

                          {item.status === 'error' && (
                            <button
                              type="button"
                              onClick={() => convertSingle(item.id, options)}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/30 transition hover:bg-rose-500/30"
                            >
                              <LuRefreshCw className="h-3.5 w-3.5" />
                              Retry
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            disabled={item.status === 'converting'}
                            aria-label={`Remove ${item.file.name}`}
                            className="rounded-full p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                          >
                            <LuX className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress bar */}
                      {item.status === 'converting' && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>{item.stage}</span>
                            <span>{item.progress}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-[#FF7A00] transition-all duration-200"
                              style={{ width: `${Math.max(4, item.progress)}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Error message */}
                      {item.status === 'error' && item.error && (
                        <p className="mt-2.5 rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-200 ring-1 ring-rose-400/25">
                          {item.error}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        {/* Feature Highlights */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D2FF]/15 text-[#00D2FF]">
              <LuFileAudio className="h-4 w-4" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-white">WhatsApp Audio Ready</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Handles WhatsApp <code className="text-slate-300">.opus</code>,{' '}
              <code className="text-slate-300">.ogg</code>, <code className="text-slate-300">.m4a</code>, and{' '}
              <code className="text-slate-300">.aac</code> voice notes seamlessly on mobile and desktop.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <LuShieldCheck className="h-4 w-4" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-white">100% Private Processing</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              All audio decoding and encoding happens locally inside your browser. Your files are never uploaded to any server.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FFA552]">
              <LuZap className="h-4 w-4" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-white">Fast Batch Conversion</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Drop multiple files at once, choose MP3, WAV, OGG, or AIFF, preview before downloading, and save in one click.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
